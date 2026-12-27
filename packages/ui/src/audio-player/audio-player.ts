import { html, LitElement, nothing, type PropertyValues } from "lit";
import { localized } from "@lit/localize";
import { customElement, property, query, state } from "lit/decorators.js";
import { when } from "lit/directives/when.js";
import { computePeaks } from "../internals/audio/peaks.js";
import { clampLevel } from "../internals/audio/stream-level.js";
import { withComponentPresets } from "../internals/controllers/preset-controller.js";
import { SlotPresenceController } from "../internals/controllers/slot-presence.js";
import { ICONS } from "../internals/icon.js";
import { msg } from "../internals/utils/localize.js";
import { VuButton } from "../button/button.js";
import { VuDropdown } from "../dropdown/dropdown.js";
import { VuDropdownItem } from "../dropdown-item/dropdown-item.js";
import { VuIcon } from "../icon/icon.js";
import { VuSpinner } from "../spinner/spinner.js";
import { formatVideoTime } from "../video/internals/video-format.js";
import { VuWaveform } from "../waveform/waveform.js";
import type { VuWaveformSeekDetail } from "../waveform/waveform.types.js";
import { audioPlayerStyles } from "./audio-player.style.js";
import type {
  VuAudioPlayerErrorDetail,
  VuAudioPlayerLayout,
  VuAudioPlayerPlaybackDetail,
  VuAudioPlayerPreload,
  VuAudioPlayerRateDetail,
  VuAudioPlayerSeekDetail,
  VuAudioPlayerVariant,
  VuAudioPlayerVolumeDetail,
} from "./audio-player.types.js";

export type {
  VuAudioPlayerErrorDetail,
  VuAudioPlayerLayout,
  VuAudioPlayerPlaybackDetail,
  VuAudioPlayerPreload,
  VuAudioPlayerRateDetail,
  VuAudioPlayerSeekDetail,
  VuAudioPlayerVariant,
  VuAudioPlayerVolumeDetail,
} from "./audio-player.types.js";

/** `HTMLMediaElement.HAVE_FUTURE_DATA`: enough is loaded to play on. */
const HAVE_FUTURE_DATA = 3;

/** An empty list draws the waveform as a plain line. */
const NO_PEAKS: number[] = [];

const seconds = (value: number): number => (Number.isFinite(value) && value > 0 ? value : 0);
const stop = (event: Event) => event.stopPropagation();

/** The player that is making sound; starting another one pauses it. */
const page: { sounding: VuAudioPlayer | null } = { sounding: null };

/**
 * @element vu-audio-player
 *
 * @summary An audio player component with a waveform, speed menu and volume.
 *
 * @status stable
 * @since 0.1.0
 *
 * @documentation https://velkinui.com/docs/components/audio-player
 * @dependency vu-button
 * @dependency vu-dropdown
 * @dependency vu-dropdown-item
 * @dependency vu-icon
 * @dependency vu-spinner
 * @dependency vu-waveform
 *
 * @slot start - Cover art or an avatar before the title.
 *
 * @property {string} src - Audio URL.
 * @property {string} heading - Title of the recording.
 * @property {string} artist - Artist, speaker or a short description.
 * @property {string} label - Accessible name of the player. Default: the heading, or localized "Audio player".
 * @property {VuAudioPlayerLayout} layout - `compact` (one row) or `card`. Default: `"compact"`.
 * @property {VuAudioPlayerVariant} variant - Surface, as on `vu-card`. Default: `"elevated"`.
 * @property {number[] | null} peaks - Loudness outline, 0–1 per entry (see `computePeaks` of `vu-waveform`); without it the seek bar is a plain line. Default: `null`.
 * @property {boolean} loadPeaks - Downloads the whole file to draw the waveform when `peaks` is not set. Default: `false`.
 * @property {number} duration - Length in seconds, shown until the file reports its own. Set it for recordings that never do, such as `MediaRecorder` output. Default: `0`.
 * @property {VuAudioPlayerPreload} preload - Native preload hint. Default: `"metadata"`.
 * @property {boolean} loop - Restarts at the end. Default: `false`.
 * @property {number} volume - Volume 0–1. Default: `1`.
 * @property {boolean} muted - Mutes the sound. Default: `false`.
 * @property {number} playbackRate - Speed; `1` is normal. Default: `1`.
 * @property {number[]} rates - Speeds in the menu; empty hides it. Default: `[0.5, 0.75, 1, 1.25, 1.5, 2]`.
 *
 * @method play - Starts playback and pauses any other player; resolves to `false` when the browser refuses.
 * @method pause - Pauses playback.
 * @method seek - Moves to a time in seconds.
 *
 * @fires {CustomEvent<VuAudioPlayerPlaybackDetail>} vu-load - The length is known.
 * @fires {CustomEvent<VuAudioPlayerPlaybackDetail>} vu-play - Playback started.
 * @fires {CustomEvent<VuAudioPlayerPlaybackDetail>} vu-pause - Playback stopped, also when another player starts or `src` changes.
 * @fires {CustomEvent<VuAudioPlayerPlaybackDetail>} vu-ended - The end was reached.
 * @fires {CustomEvent<VuAudioPlayerPlaybackDetail>} vu-time-update - The position moved, a few times per second.
 * @fires {CustomEvent<VuAudioPlayerSeekDetail>} vu-seek - The user chose a position.
 * @fires {CustomEvent<VuAudioPlayerVolumeDetail>} vu-volume-change - The user changed the volume or muted.
 * @fires {CustomEvent<VuAudioPlayerRateDetail>} vu-rate-change - The user changed the speed.
 * @fires {CustomEvent<VuAudioPlayerErrorDetail>} vu-error - The audio could not be loaded or decoded.
 *
 * @csspart base - The surface.
 * @csspart start - Cover art.
 * @csspart heading - Title.
 * @csspart artist - Artist or description.
 * @csspart play - Play, pause and retry button.
 * @csspart waveform - Waveform or seek bar.
 * @csspart time - Position and length.
 * @csspart controls - Button row of the card.
 * @csspart rate - Speed button.
 * @csspart mute - Mute button.
 * @csspart volume - Volume bar of the card; hidden on touch devices.
 * @csspart error - Message shown when the audio cannot be played.
 *
 * @cssproperty --audio-player-pad - Inner padding.
 * @cssproperty --audio-player-radius - Corner radius.
 * @cssproperty --audio-player-color - Played part of the waveform.
 */
@customElement("vu-audio-player")
@localized()
@withComponentPresets
export class VuAudioPlayer extends LitElement {
  /* Marks filled slots on the host so empty regions hide in every engine. */
  private readonly slotPresence = new SlotPresenceController(this);
  static override styles = audioPlayerStyles;

  static dependencies: Record<string, CustomElementConstructor> = {
    "vu-button": VuButton,
    "vu-dropdown": VuDropdown,
    "vu-dropdown-item": VuDropdownItem,
    "vu-icon": VuIcon,
    "vu-spinner": VuSpinner,
    "vu-waveform": VuWaveform,
  };

  /** Audio URL. */
  @property({ type: String }) src = "";
  /** Title of the recording. */
  @property({ type: String }) heading = "";
  /** Artist, speaker or a short description. */
  @property({ type: String }) artist = "";
  /** Accessible name of the player. */
  @property({ type: String }) label = "";
  /** `compact` (one row) or `card`. */
  @property({ type: String, reflect: true }) layout: VuAudioPlayerLayout = "compact";
  /** Surface, as on `vu-card`. */
  @property({ type: String, reflect: true }) variant: VuAudioPlayerVariant = "elevated";
  /** Loudness outline, 0–1 per entry. */
  @property({ attribute: false }) peaks: number[] | null = null;
  /** Downloads the whole file to draw the waveform. */
  @property({ type: Boolean }) loadPeaks = false;
  /** Length in seconds until the file reports its own. */
  @property({ type: Number }) duration = 0;
  /** Native preload hint. */
  @property({ type: String }) preload: VuAudioPlayerPreload = "metadata";
  /** Restarts at the end. */
  @property({ type: Boolean }) loop = false;
  /** Volume 0–1. */
  @property({ type: Number }) volume = 1;
  /** Mutes the sound. */
  @property({ type: Boolean, reflect: true }) muted = false;
  /** Speed; `1` is normal. */
  @property({ type: Number }) playbackRate = 1;
  /** Speeds in the menu. */
  @property({ attribute: false }) rates: number[] = [0.5, 0.75, 1, 1.25, 1.5, 2];

  @state() private _playing = false;
  /** Playback is wanted but the sound has not arrived. */
  @state() private _waiting = false;
  @state() private _failed = false;
  @state() private _time = 0;
  /** Length reported by the file; `0` while unknown or endless. */
  @state() private _fileDuration = 0;
  /** Time under the pointer while dragging. */
  @state() private _dragTime: number | null = null;
  @state() private _ownPeaks: number[] | null = null;

  @query("audio") private _audio!: HTMLAudioElement | null;

  private _raf = 0;
  /** `src` whose peaks were asked for, with the way to cancel the download. */
  private _peaksFor = "";
  private _peaksLoad: AbortController | null = null;
  /** Playback was cut off by a new `src`; reported once the change is rendered. */
  private _cutOff: VuAudioPlayerPlaybackDetail | null = null;

  private get _length(): number {
    return this._fileDuration || seconds(this.duration);
  }

  private get _detail(): VuAudioPlayerPlaybackDetail {
    return { currentTime: this._audio?.currentTime ?? this._time, duration: this._length };
  }

  override connectedCallback(): void {
    super.connectedCallback();
    if (!this.hasUpdated) return;
    void this._syncPeaks();
    this._followPlayback();
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    cancelAnimationFrame(this._raf);
    this._dragTime = null;
    this._audio?.pause();
    if (this._peaksLoad) {
      this._peaksLoad.abort();
      this._peaksLoad = null;
      this._peaksFor = "";
    }
    if (page.sounding === this) page.sounding = null;
  }

  protected override willUpdate(changed: PropertyValues): void {
    if (!changed.has("src")) return;
    if (this._playing) this._cutOff = { currentTime: this._time, duration: this._length };
    if (page.sounding === this) page.sounding = null;
    this._playing = false;
    this._waiting = false;
    this._failed = false;
    this._time = 0;
    this._fileDuration = 0;
    this._dragTime = null;
    this._ownPeaks = null;
  }

  protected override updated(changed: PropertyValues): void {
    const audio = this._audio!;
    /* Without its attribute an <audio> keeps the old file until it loads again. */
    if (changed.get("src") && !this.src) audio.load();
    if (changed.has("volume")) audio.volume = clampLevel(this.volume);
    if (changed.has("muted")) audio.muted = this.muted;
    if (changed.has("playbackRate") || changed.has("src")) this._applyRate();
    if (changed.has("_playing")) this._followPlayback();
    if (changed.has("src") || changed.has("loadPeaks") || changed.has("peaks")) {
      void this._syncPeaks();
    }
    if (this._cutOff) {
      this._emit<VuAudioPlayerPlaybackDetail>("vu-pause", this._cutOff);
      this._cutOff = null;
    }
  }

  /** Starts playback and pauses any other player; resolves to `false` when the browser refuses. */
  async play(): Promise<boolean> {
    if (this.isUpdatePending) await this.updateComplete;
    const audio = this._audio;
    if (!audio || !this.src) return false;
    if (this._failed) {
      this._failed = false;
      audio.load();
    }
    this._waiting = audio.readyState < HAVE_FUTURE_DATA;
    try {
      await audio.play();
      return true;
    } catch {
      /* Blocked until the user acts, paused again or replaced; a broken file fires "error". */
      if (audio.paused) this._waiting = false;
      return false;
    }
  }

  /** Pauses playback. */
  pause(): void {
    this._audio?.pause();
  }

  /** Moves to a time in seconds. */
  seek(time: number): void {
    if (!this._audio || !Number.isFinite(time)) return;
    const target = Math.min(Math.max(0, time), this._length || Infinity);
    this._audio.currentTime = target;
    this._time = target;
  }

  private _emit<T>(type: string, detail: T): void {
    this.dispatchEvent(new CustomEvent<T>(type, { detail, bubbles: true, composed: true }));
  }

  private _applyRate(): void {
    const audio = this._audio;
    if (!audio) return;
    const rate = seconds(this.playbackRate) || 1;
    try {
      /* The default is what a newly loaded file starts with. */
      audio.defaultPlaybackRate = rate;
      audio.playbackRate = rate;
    } catch {
      /* The browser does not support this speed. */
    }
  }

  /** `timeupdate` comes about four times a second; the playhead moves with every frame. */
  private _followPlayback(): void {
    cancelAnimationFrame(this._raf);
    if (!this._playing || !this.isConnected) return;
    const tick = () => {
      if (this._audio) this._time = this._audio.currentTime;
      this._raf = requestAnimationFrame(tick);
    };
    this._raf = requestAnimationFrame(tick);
  }

  private async _syncPeaks(): Promise<void> {
    const wanted = this.loadPeaks && !this.peaks && this.isConnected ? this.src : "";
    if (wanted === this._peaksFor) return;
    this._peaksLoad?.abort();
    this._peaksLoad = null;
    this._peaksFor = wanted;
    if (!wanted) return;
    const load = new AbortController();
    this._peaksLoad = load;
    try {
      const response = await fetch(wanted, { signal: load.signal });
      if (!response.ok) return;
      const peaks = await computePeaks(await response.arrayBuffer());
      if (!load.signal.aborted) this._ownPeaks = peaks;
    } catch {
      /* The plain seek bar stays; the player itself reports files that cannot be played. */
    } finally {
      if (this._peaksLoad === load) this._peaksLoad = null;
    }
  }

  private _onPlay = (): void => {
    if (page.sounding !== this) page.sounding?.pause();
    page.sounding = this;
    this._playing = true;
    this._emit<VuAudioPlayerPlaybackDetail>("vu-play", this._detail);
  };

  private _onPause = (): void => {
    if (page.sounding === this) page.sounding = null;
    this._waiting = false;
    /* A new src or an error already reported the stop. */
    if (!this._playing) return;
    this._playing = false;
    this._time = this._audio?.currentTime ?? this._time;
    this._emit<VuAudioPlayerPlaybackDetail>("vu-pause", this._detail);
  };

  private _onEnded = (): void => {
    this._onPause();
    this._emit<VuAudioPlayerPlaybackDetail>("vu-ended", this._detail);
  };

  private _onTimeUpdate = (): void => {
    const time = this._audio?.currentTime ?? 0;
    /* A new file resets the position; that is not playback. */
    if (time === this._time && !this._playing) return;
    this._time = time;
    this._emit<VuAudioPlayerPlaybackDetail>("vu-time-update", this._detail);
  };

  private _onDuration = (): void => {
    this._fileDuration = seconds(this._audio?.duration ?? 0);
  };

  private _onMetadata = (): void => {
    this._onDuration();
    this._emit<VuAudioPlayerPlaybackDetail>("vu-load", this._detail);
  };

  private _onWaiting = (): void => {
    this._waiting = this._playing;
  };

  private _onReady = (): void => {
    this._waiting = false;
  };

  private _onError = (): void => {
    const error = this._audio?.error;
    this._onPause();
    this._failed = true;
    this._emit<VuAudioPlayerErrorDetail>("vu-error", {
      code: error?.code ?? 0,
      message: error?.message ?? "",
    });
  };

  private _onPlayButton = (): void => {
    if (this._playing) this.pause();
    else void this.play();
  };

  private _onDrag = (event: CustomEvent<VuWaveformSeekDetail>): void => {
    event.stopPropagation();
    this._dragTime = event.detail.currentTime;
  };

  /** A page scroll took over the touch: the waveform drops its drag without a seek. */
  private _onDragCancel = (): void => {
    this._dragTime = null;
  };

  private _onSeek = (event: CustomEvent<VuWaveformSeekDetail>): void => {
    event.stopPropagation();
    this._dragTime = null;
    if (event.detail.currentTime === null) return;
    const previousTime = this._time;
    this.seek(event.detail.currentTime);
    this._emit<VuAudioPlayerSeekDetail>("vu-seek", { currentTime: this._time, previousTime });
  };

  private _onRate = (event: CustomEvent<{ value: string }>): void => {
    event.stopPropagation();
    const playbackRate = Number(event.detail.value);
    if (playbackRate === this.playbackRate) return;
    this.playbackRate = playbackRate;
    this._emit<VuAudioPlayerRateDetail>("vu-rate-change", { playbackRate });
  };

  private _setVolume(volume: number, muted: boolean): void {
    this.volume = volume;
    this.muted = muted;
    this._emit<VuAudioPlayerVolumeDetail>("vu-volume-change", { volume, muted });
  }

  private _onMute = (): void => {
    const silent = this.muted || !clampLevel(this.volume);
    /* Unmuting at zero volume would still be silent. */
    this._setVolume(silent ? clampLevel(this.volume) || 1 : this.volume, !silent);
  };

  private _onVolume = (event: CustomEvent<VuWaveformSeekDetail>): void => {
    event.stopPropagation();
    const { progress } = event.detail;
    /* The end of a drag repeats the last step. */
    if (progress !== this.volume || this.muted) this._setVolume(progress, false);
  };

  private _renderPlay(size: "md" | "lg") {
    const name = this._failed
      ? msg("Retry", { desc: "Retry chat message." })
      : this._playing
        ? msg("Pause", { desc: "Accessible name for the video pause control." })
        : msg("Play", { desc: "Accessible name for the video play control." });
    const icon = this._failed ? ICONS.reset : this._playing ? ICONS.pause : ICONS.play;
    return html`<vu-button
      part="play"
      iconOnly
      color="primary"
      size=${size}
      .label=${name}
      ?disabled=${!this.src}
      @click=${this._onPlayButton}
      ><vu-icon animated icon=${icon} ?data-waiting=${this._waiting} aria-hidden="true"></vu-icon
      >${when(
        this._waiting,
        () => html`<vu-spinner size="sm" aria-hidden="true"></vu-spinner>`,
      )}</vu-button
    >`;
  }

  private _renderTitles() {
    return when(
      this.heading || this.artist,
      () =>
        html`<div class="titles">
          ${when(this.heading, () => html`<span part="heading" dir="auto">${this.heading}</span>`)}
          ${when(this.artist, () => html`<span part="artist" dir="auto">${this.artist}</span>`)}
        </div>`,
    );
  }

  private _renderSeek(size: "sm" | "md") {
    if (this._failed) {
      return html`<p part="error" role="alert">
        ${msg("This audio can't be played.", { desc: "The audio file failed to load." })}
      </p>`;
    }
    return html`<vu-waveform
      part="waveform"
      seekable
      size=${size}
      .peaks=${this.peaks ?? this._ownPeaks ?? NO_PEAKS}
      .duration=${this._length}
      .currentTime=${this._time}
      .disabled=${!this._length}
      @vu-input=${this._onDrag}
      @vu-seek=${this._onSeek}
      @pointercancel=${this._onDragCancel}
    ></vu-waveform>`;
  }

  /** The compact row has space for one time: the length at rest, the position after that. */
  private _renderTime() {
    const time = this._dragTime ?? this._time;
    const now = formatVideoTime(time);
    const end = this._length ? formatVideoTime(this._length) : "";
    return html`<span part="time" aria-hidden="true"
      >${
        this.layout === "card"
          ? html`<span>${now}</span><span>${end}</span>`
          : (time || this._playing ? now : end) || now
      }</span
    >`;
  }

  private _renderRate() {
    if (!this.rates.length) return nothing;
    const text = (rate: number) => `${rate}×`;
    return html`<vu-dropdown
      size="sm"
      .value=${String(this.playbackRate)}
      @vu-select=${this._onRate}
      @vu-open=${stop}
      @vu-close=${stop}
      @vu-open-change=${stop}
    >
      <vu-button slot="trigger" part="rate" variant="ghost" size="sm">
        <span class="rate"
          ><span class="visually-hidden"
            >${msg("Playback speed", { desc: "Audio player speed menu; the speed follows." })}
          </span>
          ${text(this.playbackRate)}</span
        >
      </vu-button>
      ${this.rates.map(
        (rate) =>
          html`<vu-dropdown-item
            kind="radio"
            .value=${String(rate)}
            .label=${text(rate)}
            .checked=${rate === this.playbackRate}
          ></vu-dropdown-item>`,
      )}
    </vu-dropdown>`;
  }

  private _renderMute() {
    const silent = this.muted || !clampLevel(this.volume);
    return html`<vu-button
      part="mute"
      iconOnly
      variant="ghost"
      size="sm"
      .label=${
        silent
          ? msg("Unmute", { desc: "Accessible name for the video unmute control." })
          : msg("Mute", { desc: "Accessible name for the video mute control." })
      }
      @click=${this._onMute}
      ><vu-icon icon=${silent ? ICONS.volumeMute : ICONS.volumeHigh} aria-hidden="true"></vu-icon
    ></vu-button>`;
  }

  /** The plain line of the waveform doubles as the volume bar, so both bars look the same. */
  private _renderVolume() {
    return html`<vu-waveform
      part="volume"
      seekable
      size="sm"
      .peaks=${NO_PEAKS}
      .progress=${this.muted ? 0 : this.volume}
      .label=${msg("Volume", {
        id: "nu.video.volumeSlider",
        desc: "Accessible name for the video volume slider.",
      })}
      @vu-input=${this._onVolume}
      @vu-seek=${this._onVolume}
    ></vu-waveform>`;
  }

  private _renderCompact() {
    return html`
      <span part="start"><slot name="start"></slot></span>
      ${this._renderPlay("md")}
      <div class="main">${this._renderTitles()}${this._renderSeek("sm")}</div>
      ${when(!this._failed, () => html`${this._renderTime()}${this._renderRate()}`)}
      ${this._renderMute()}
    `;
  }

  private _renderCard() {
    return html`
      <div class="header">
        <span part="start"><slot name="start"></slot></span>
        ${this._renderTitles()}
      </div>
      <div class="main">
        ${this._renderSeek("md")}${when(!this._failed, () => this._renderTime())}
      </div>
      <div part="controls">
        <span>${when(!this._failed, () => this._renderRate())}</span>
        ${this._renderPlay("lg")}
        <div class="volume">${this._renderMute()}${this._renderVolume()}</div>
      </div>
    `;
  }

  override render() {
    const name =
      this.label.trim() ||
      this.heading.trim() ||
      msg("Audio player", { desc: "Accessible name of an audio player without a title." });
    return html`
      <div
        part="base"
        role="group"
        aria-label=${name}
        aria-busy=${this._waiting ? "true" : "false"}
      >
        ${this.layout === "card" ? this._renderCard() : this._renderCompact()}
      </div>
      <audio
        src=${this.src || nothing}
        preload=${this.preload}
        ?loop=${this.loop}
        @play=${this._onPlay}
        @playing=${this._onReady}
        @canplay=${this._onReady}
        @waiting=${this._onWaiting}
        @pause=${this._onPause}
        @ended=${this._onEnded}
        @timeupdate=${this._onTimeUpdate}
        @durationchange=${this._onDuration}
        @loadedmetadata=${this._onMetadata}
        @error=${this._onError}
      ></audio>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "vu-audio-player": VuAudioPlayer;
  }
}
