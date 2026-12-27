import { localized } from "@lit/localize";
import { html, LitElement, type PropertyValues } from "lit";
import { customElement, property, query, state } from "lit/decorators.js";
import { ifDefined } from "lit/directives/if-defined.js";
import { canUseDocument } from "../internals/utils/env.js";
import { getDeepActiveElement } from "../internals/utils/focus.js";
import { VuIcon } from "../icon/icon.js";
import { renderVideoControls } from "./internals/video-controls.render.js";
import { playSkipRipple } from "./internals/video-skip-ripple.js";
import {
  detectVideoFullscreenMode,
  exitDocumentFullscreen,
  FULLSCREEN_CHANGE_EVENTS,
  isElementFullscreen,
  requestElementFullscreen,
  type WebkitVideoElement,
} from "./internals/video-fullscreen.js";
import { detectVideoVolumeSupport } from "./internals/video-volume-support.js";
import { videoStyles } from "./video.style.js";
import type {
  VuVideoFit,
  VuVideoPlaybackDetail,
  VuVideoPreload,
  VuVideoSeekDetail,
} from "./video.types.js";
import { defaultTruePresenceConverter } from "../internals/utils/boolean-attribute.js";
import { withComponentPresets } from "../internals/controllers/preset-controller.js";

export type {
  VuVideoFit,
  VuVideoPlaybackDetail,
  VuVideoPreload,
  VuVideoSeekDetail,
} from "./video.types.js";

const CONTROLS_IDLE_MS = 2500;

/** Attributes of slotted `<source>` / `<track>` that are mirrored onto the inner clones. */
const MIRRORED_MEDIA_ATTRIBUTES = [
  "src",
  "type",
  "media",
  "srcset",
  "sizes",
  "kind",
  "srclang",
  "label",
  "default",
];

function isSource(el: Element): boolean {
  return el.localName === "source";
}

function isCaptionTrack(track: TextTrack): boolean {
  return track.kind === "captions" || track.kind === "subtitles";
}

/**
 * @element vu-video
 *
 * @summary A video player component with custom overlay controls.
 *
 * @status stable
 * @since 0.1.0
 *
 * @documentation https://velkinui.com/docs/components/video
 * @dependency vu-icon
 *
 * @slot - Optional `<source>` or `<track>` elements; copies are mirrored into the inner `<video>`
 *   (media elements ignore slotted children) whenever the slot's assigned elements change, and
 *   later attribute edits on them (`src`, `srclang`, `default`, …) are mirrored too. Caption /
 *   subtitle tracks add a CC toggle to the control bar.
 *
 * @property {string} src - Primary video URL.
 * @property {string} poster - Poster image URL.
 * @property {VuVideoFit} fit - Object-fit preset. Default: `"cover"`.
 * @property {VuVideoPreload} preload - Native preload hint. Default: `"metadata"`.
 * @property {boolean} autoplay - Starts playback when allowed. Default: `false`.
 * @property {boolean} loop - Restarts when the clip ends. Default: `false`.
 * @property {boolean} muted - Mutes audio output. Default: `false`.
 * @property {boolean} playsinline - Sets `playsinline` on mobile. Default: `true`.
 * @property {boolean} controls - Renders the custom control bar. Default: `true`.
 * @property {string} playLabel - Play accessible name (`playlabel` attr).
 * @property {string} pauseLabel - Pause accessible name (`pauselabel` attr).
 * @property {string} muteLabel - Mute accessible name (`mutelabel` attr).
 * @property {string} unmuteLabel - Unmute accessible name (`unmutelabel` attr).
 * @property {string} fullscreenLabel - Enter-fullscreen accessible name (`fullscreenlabel` attr).
 * @property {string} exitFullscreenLabel - Exit-fullscreen accessible name (`exitfullscreenlabel` attr).
 * @property {string} seekLabel - Seek slider accessible name (`seeklabel` attr).
 * @property {string} volumeLabel - Volume slider accessible name (`volumelabel` attr).
 * @property {string} captionsLabel - Captions toggle accessible name (`captionslabel` attr).
 * @property {string} label - Player accessible name.
 *
 * @attr volumeunavailable - Present when programmatic volume is unsupported.
 *
 * @method play - Starts playback.
 * @method pause - Pauses playback.
 * @method togglePlay - Toggles play and pause.
 *
 * @fires {CustomEvent<VuVideoPlaybackDetail>} vu-play - When playback starts.
 * @fires {CustomEvent<VuVideoPlaybackDetail>} vu-pause - When playback pauses.
 * @fires {CustomEvent<VuVideoSeekDetail>} vu-seek - When the user commits a seek.
 * @fires {CustomEvent<VuVideoPlaybackDetail>} vu-ended - When playback ends.
 *
 * @csspart base - Root layout shell.
 * @csspart video - Native `<video>` element.
 * @csspart controls - Full-screen overlay chrome.
 * @csspart volume-shell - Volume button and popover anchor.
 * @csspart volume-popover - Vertical volume slider panel.
 * @csspart volume-rail - Rotated slider layout wrapper.
 * @csspart volume - Vertical volume range input.
 * @csspart bottom-bar - Bottom control bar: elapsed time, scrubber, remaining time and actions.
 * @csspart actions - Trailing volume, captions and fullscreen buttons in the bottom bar
 *   (replaces the former `top-bar` part).
 * @csspart seek - Progress seek slider.
 * @csspart play - Center play or pause button.
 * @csspart time-current - Elapsed time readout.
 * @csspart time-remaining - Remaining time readout.
 * @csspart mute - Volume button.
 * @csspart captions - Captions (CC) toggle; rendered only when the media has caption or
 *   subtitle tracks.
 * @csspart fullscreen - Fullscreen toggle; hidden when no fullscreen API is available (phones
 *   on mobile WebKit use the native `<video>` fullscreen player instead).
 */
@customElement("vu-video")
@localized()
@withComponentPresets
export class VuVideo extends LitElement {
  static override styles = videoStyles;

  static dependencies: Record<string, CustomElementConstructor> = {
    "vu-icon": VuIcon,
  };

  /** Primary video URL. */
  @property({ type: String })
  src = "";

  /** Poster image URL. */
  @property({ type: String })
  poster = "";

  /** Object-fit preset. */
  @property({ type: String, reflect: true })
  fit: VuVideoFit = "cover";

  /** Native preload hint. */
  @property({ type: String })
  preload: VuVideoPreload = "metadata";

  /** Starts playback when allowed. */
  @property({ type: Boolean })
  autoplay = false;

  /** Restarts when the clip ends. */
  @property({ type: Boolean })
  loop = false;

  /** Mutes audio output. */
  @property({ type: Boolean, reflect: true })
  muted = false;

  /** Sets `playsinline` on mobile. */
  @property({ type: Boolean, converter: defaultTruePresenceConverter })
  playsinline = true;

  /** Renders the custom control bar. */
  @property({ type: Boolean, reflect: true, converter: defaultTruePresenceConverter })
  controls = true;

  /** Play accessible name. */
  @property({ type: String })
  playLabel = "";

  /** Pause accessible name. */
  @property({ type: String })
  pauseLabel = "";

  /** Mute accessible name. */
  @property({ type: String })
  muteLabel = "";

  /** Unmute accessible name. */
  @property({ type: String })
  unmuteLabel = "";

  /** Enter-fullscreen accessible name. */
  @property({ type: String })
  fullscreenLabel = "";

  /** Exit-fullscreen accessible name. */
  @property({ type: String })
  exitFullscreenLabel = "";

  /** Seek slider accessible name. */
  @property({ type: String })
  seekLabel = "";

  /** Volume slider accessible name. */
  @property({ type: String })
  volumeLabel = "";

  /** Captions (CC) toggle accessible name. */
  @property({ type: String })
  captionsLabel = "";

  /** Player accessible name. */
  @property({ type: String })
  label = "";

  @state()
  private _playing = false;

  @state()
  private _currentTime = 0;

  @state()
  private _duration = 0;

  @state()
  private _volume = 1;

  @state()
  private _fullscreen = false;

  @state()
  private _volumeOpen = false;

  @state()
  private _volumeUnavailable = false;

  @state()
  private _controlsHidden = false;

  /** Live stream (`duration === Infinity`). */
  @state()
  private _live = false;

  /** Seekable window (live / DVR streams). */
  @state()
  private _seekStart = 0;

  @state()
  private _seekEnd = 0;

  @state()
  private _hasCaptions = false;

  @state()
  private _captionsOn = false;

  @query('[part="base"]')
  private _baseEl!: HTMLElement;

  @query('[part="video"]')
  private _videoEl!: HTMLVideoElement;

  private _idleTimer: ReturnType<typeof setTimeout> | null = null;

  /** Playhead before the current scrub started (`null` = no scrub in progress). */
  private _seekPreviousTime: number | null = null;

  /** Caption track shown before the CC toggle turned captions off (restored on re-enable). */
  private _lastCaptionTrack: TextTrack | null = null;

  /** Watches attribute edits on slotted `<source>` / `<track>` elements. */
  private _mediaAttrObserver: MutationObserver | null = null;

  private _volumeSupportChecked = false;

  private _volumeCheckGeneration = 0;

  /** A volume probe is running (`durationchange` and `loadedmetadata` both request one). */
  private _volumeCheckInFlight = false;

  /** Slotted `<source>` / `<track>` → its clone inside the shadow `<video>`. */
  private _mirroredMediaChildren = new Map<Element, Element>();

  /** rAF handle for the playhead loop (0 = idle). */
  private _progressRaf = 0;

  override connectedCallback(): void {
    super.connectedCallback();
    if (!canUseDocument()) return;
    // Reconnected while playing: resume the playhead loop.
    if (this.hasUpdated) this._syncProgressLoop();
    for (const eventName of FULLSCREEN_CHANGE_EVENTS) {
      document.addEventListener(eventName, this._onFullscreenChange);
    }
    this._observeMediaAttributes();
  }

  override disconnectedCallback(): void {
    if (canUseDocument()) {
      for (const eventName of FULLSCREEN_CHANGE_EVENTS) {
        document.removeEventListener(eventName, this._onFullscreenChange);
      }
    }
    this._mediaAttrObserver?.disconnect();
    this._mediaAttrObserver = null;
    this._volumeCheckGeneration++;
    this._clearIdleTimer();
    this._stopProgressLoop();
    super.disconnectedCallback();
  }

  private _observeMediaAttributes(): void {
    if (this._mediaAttrObserver || typeof MutationObserver === "undefined") return;
    this._mediaAttrObserver = new MutationObserver(this._onMediaAttributesChanged);
    this._mediaAttrObserver.observe(this, {
      attributes: true,
      subtree: true,
      attributeFilter: MIRRORED_MEDIA_ATTRIBUTES,
    });
  }

  /** Copies attribute edits on slotted `<source>` / `<track>` onto their inner clones. */
  private _onMediaAttributesChanged = (records: MutationRecord[]): void => {
    let sourceChanged = false;
    for (const record of records) {
      const clone = this._mirroredMediaChildren.get(record.target as Element);
      const name = record.attributeName;
      if (!clone || !name) continue;
      const value = (record.target as Element).getAttribute(name);
      if (value === clone.getAttribute(name)) continue;
      if (value === null) clone.removeAttribute(name);
      else clone.setAttribute(name, value);
      if (clone.localName === "source") sourceChanged = true;
    }
    // Browsers ignore edits to a <source> until the media is loaded again.
    if (sourceChanged && !this._videoEl.hasAttribute("src")) this._videoEl.load();
    this._syncCaptionState();
  };

  override updated(changed: PropertyValues<this>): void {
    if (changed.has("muted") && this._videoEl) {
      this._videoEl.muted = this.muted;
    }
    // Removing the src attribute alone keeps the old video playable.
    if (changed.get("src")?.trim() && !this.src.trim()) this._videoEl?.load();
    if ((changed as PropertyValues).has("_playing")) this._syncProgressLoop();
  }

  /**
   * `timeupdate` fires only ~4×/s, so the playhead stepped visibly. While playing, read
   * `currentTime` every frame instead (the seek fill and thumb render from that one value).
   * Skipped while scrubbing (the pointer owns the value) and while the controls are hidden.
   */
  private _syncProgressLoop(): void {
    if (!this._playing || typeof requestAnimationFrame !== "function") {
      this._stopProgressLoop();
      return;
    }
    if (this._progressRaf) return;
    const tick = () => {
      const video = this._videoEl;
      if (!this._playing || !video || !this.isConnected) {
        this._progressRaf = 0;
        return;
      }
      if (this._seekPreviousTime === null && !this._controlsHidden) {
        const time = video.currentTime;
        if (time !== this._currentTime) this._currentTime = time;
      }
      this._progressRaf = requestAnimationFrame(tick);
    };
    this._progressRaf = requestAnimationFrame(tick);
  }

  private _stopProgressLoop(): void {
    if (this._progressRaf && typeof cancelAnimationFrame === "function") {
      cancelAnimationFrame(this._progressRaf);
    }
    this._progressRaf = 0;
  }

  /** Starts playback (returns the native `play()` promise). */
  async play(): Promise<void> {
    await this._videoEl?.play();
  }

  /** Pauses playback. */
  pause(): void {
    this._videoEl?.pause();
  }

  /** Toggles play / pause. */
  togglePlay(): void {
    if (this._playing) this.pause();
    else this._playFromUi();
  }

  /** UI-initiated play: autoplay policy / interrupted-play rejections are expected, not errors. */
  private _playFromUi(): void {
    this.play().catch(() => {
      this._playing = !!this._videoEl && !this._videoEl.paused;
    });
  }

  override firstUpdated(): void {
    const tracks = this._videoEl?.textTracks as TextTrackList | undefined;
    // jsdom exposes `textTracks` as a plain array (no events).
    if (tracks && typeof tracks.addEventListener === "function") {
      tracks.addEventListener("addtrack", this._syncCaptionState);
      tracks.addEventListener("removetrack", this._syncCaptionState);
      tracks.addEventListener("change", this._syncCaptionState);
    }
    const video = this._videoEl as WebkitVideoElement | undefined;
    video?.addEventListener("webkitbeginfullscreen", this._onVideoFullscreenChange);
    video?.addEventListener("webkitendfullscreen", this._onVideoFullscreenChange);
    const slot = this.renderRoot.querySelector<HTMLSlotElement>("video > slot:not([name])");
    if (slot) this._mirrorSlottedMedia(slot, { deferState: true });
  }

  private _captionTracks(): TextTrack[] {
    const list = this._videoEl?.textTracks;
    if (!list) return [];
    return Array.from({ length: list.length }, (_, i) => list[i]).filter(
      (track): track is TextTrack => !!track && isCaptionTrack(track),
    );
  }

  private _syncCaptionState = (): void => {
    const tracks = this._captionTracks();
    this._hasCaptions = tracks.length > 0;
    const showing = tracks.find((track) => track.mode === "showing");
    this._captionsOn = !!showing;
    if (showing) this._lastCaptionTrack = showing;
  };

  /** CC toggle: hides every caption track, or shows the last-used / default / first one. */
  private _toggleCaptions(): void {
    const tracks = this._captionTracks();
    if (!tracks.length) return;
    if (tracks.some((track) => track.mode === "showing")) {
      for (const track of tracks) if (track.mode === "showing") track.mode = "disabled";
    } else {
      const defaultClone = [...this._mirroredMediaChildren.values()].find(
        (el): el is HTMLTrackElement => el.localName === "track" && el.hasAttribute("default"),
      );
      const next =
        (this._lastCaptionTrack && tracks.includes(this._lastCaptionTrack)
          ? this._lastCaptionTrack
          : null) ??
        tracks.find((track) => defaultClone?.track === track) ??
        tracks[0];
      next.mode = "showing";
    }
    this._syncCaptionState();
    this._revealControls();
    if (this._playing) this._scheduleControlsHide();
  }

  private _onMediaSlotChange = (event: Event): void => {
    this._mirrorSlottedMedia(event.target as HTMLSlotElement);
  };

  /**
   * Media elements only use their own `<source>` / `<track>` children, never slotted ones,
   * so mirror clones of the assigned elements into the shadow `<video>`.
   * `deferState` (from `firstUpdated`): read caption state after this update finishes, so
   * the CC toggle doesn't schedule a second update from inside the first (change-in-update).
   */
  private _mirrorSlottedMedia(slot: HTMLSlotElement, { deferState = false } = {}): void {
    const video = this._videoEl;
    if (!video) return;
    const hadSource = [...this._mirroredMediaChildren.keys()].some(isSource);
    for (const node of this._mirroredMediaChildren.values()) node.remove();
    this._mirroredMediaChildren.clear();
    const assigned = slot
      .assignedElements({ flatten: true })
      .filter((el) => el.localName === "source" || el.localName === "track");
    for (const el of assigned) {
      const clone = el.cloneNode(true) as Element;
      video.appendChild(clone);
      this._mirroredMediaChildren.set(el, clone);
    }
    if (!deferState) this._syncCaptionState();
    else
      queueMicrotask(() => {
        if (this.isConnected) this._syncCaptionState();
      });
    // Added or removed: a <source> only triggers resource selection on an idle element.
    if (
      !video.hasAttribute("src") &&
      (hadSource || assigned.some(isSource)) &&
      video.networkState !== HTMLMediaElement.NETWORK_EMPTY
    ) {
      video.load();
    }
  }

  override render() {
    const span = this._live ? this._seekEnd - this._seekStart : this._duration;
    const offset = this._live ? this._currentTime - this._seekStart : this._currentTime;
    const progressPercent = span > 0 ? Math.max(0, Math.min(100, (offset / span) * 100)) : 0;

    return html`
      <div
        part="base"
        tabindex="0"
        role="group"
        aria-label=${ifDefined(this.label.trim() || undefined)}
        @keydown=${this._onHostKeydown}
        @pointermove=${this._onPointerActivity}
        @pointerenter=${this._onPointerActivity}
        @focusin=${this._onPointerActivity}
        @focusout=${this._onFocusOut}
        @pointerleave=${this._onPointerLeave}
        @click=${this._onBaseClick}
      >
        <video
          part="video"
          src=${ifDefined(this.src.trim() || undefined)}
          poster=${ifDefined(this.poster.trim() || undefined)}
          aria-label=${ifDefined(this.label.trim() || undefined)}
          preload=${this.preload}
          ?autoplay=${this.autoplay}
          ?loop=${this.loop}
          ?muted=${this.muted}
          ?playsinline=${this.playsinline}
          @click=${this._onVideoClick}
          @play=${this._onVideoPlay}
          @pause=${this._onVideoPause}
          @timeupdate=${this._onTimeUpdate}
          @progress=${this._onProgress}
          @loadedmetadata=${this._onLoadedMetadata}
          @durationchange=${this._onLoadedMetadata}
          @volumechange=${this._onVolumeChange}
          @ended=${this._onEnded}
          @emptied=${this._onEmptied}
        >
          <slot @slotchange=${this._onMediaSlotChange}></slot>
        </video>
        <div class="skips" aria-hidden="true"></div>
        ${renderVideoControls({
          controls: this.controls,
          controlsHidden: this._controlsHidden,
          playing: this._playing,
          muted: this.muted,
          volumeUnavailable: this._volumeUnavailable,
          volumeOpen: this._volumeOpen,
          fullscreen: this._fullscreen,
          fullscreenAvailable: detectVideoFullscreenMode() !== "none",
          currentTime: this._currentTime,
          duration: this._duration,
          live: this._live,
          seekStart: this._seekStart,
          seekEnd: this._seekEnd,
          progressPercent,
          volumePercent: this._volume * 100,
          hasCaptions: this._hasCaptions,
          captionsOn: this._captionsOn,
          playLabel: this.playLabel,
          pauseLabel: this.pauseLabel,
          muteLabel: this.muteLabel,
          unmuteLabel: this.unmuteLabel,
          fullscreenLabel: this.fullscreenLabel,
          exitFullscreenLabel: this.exitFullscreenLabel,
          seekLabel: this.seekLabel,
          volumeLabel: this.volumeLabel,
          captionsLabel: this.captionsLabel,
          onCaptionsToggle: () => this._toggleCaptions(),
          onPlayToggle: () => this.togglePlay(),
          onVolumeButtonClick: () => this._onVolumeButtonClick(),
          onVolumeClose: () => this._closeVolumePopover(),
          onFullscreenToggle: () => void this._toggleFullscreen().catch(() => {}),
          onSeekInput: (event) => this._onSeekInput(event),
          onSeekChange: (event) => this._onSeekChange(event),
          onSeekKeydown: (event) => this._onSeekKeydown(event),
          onVolumeInput: (event) => this._onVolumeInput(event),
        })}
      </div>
    `;
  }

  private _onBaseClick(event: Event): void {
    const target = event.target as HTMLElement;
    /* The layer with the controls covers the picture; a click beside them is one on the picture. */
    const onLayer = target.matches('[part="controls"]');
    if (onLayer && this._volumeOpen) {
      this._closeVolumePopover();
      return;
    }
    if (!onLayer && target.closest('[part="controls"]')) {
      if (!target.closest('[part="volume-shell"]')) {
        this._closeVolumePopover();
      }
      return;
    }

    this._closeVolumePopover();

    if (this._playing) {
      if (this._controlsHidden) {
        this._revealControls();
        this._scheduleControlsHide();
      } else {
        this._controlsHidden = true;
        this._clearIdleTimer();
      }
      return;
    }

    this._playFromUi();
  }

  private _onVideoClick(event: Event): void {
    event.stopPropagation();
    this._onBaseClick(event);
  }

  private _onVideoPlay(): void {
    this._playing = true;
    this._controlsHidden = false;
    this._scheduleControlsHide();
    this.dispatchEvent(
      new CustomEvent<VuVideoPlaybackDetail>("vu-play", {
        detail: { currentTime: this._currentTime },
        bubbles: true,
        composed: true,
      }),
    );
  }

  private _onVideoPause(): void {
    this._playing = false;
    this._controlsHidden = false;
    this._clearIdleTimer();
    this.dispatchEvent(
      new CustomEvent<VuVideoPlaybackDetail>("vu-pause", {
        detail: { currentTime: this._currentTime },
        bubbles: true,
        composed: true,
      }),
    );
  }

  private _onTimeUpdate(): void {
    this._currentTime = this._videoEl.currentTime;
    if (this._live) this._syncSeekableRange();
  }

  /** Live streams: the seekable (DVR) window moves as the stream advances. */
  private _onProgress(): void {
    if (this._live) this._syncSeekableRange();
  }

  private _syncSeekableRange(): void {
    const ranges = this._videoEl?.seekable;
    if (!ranges || ranges.length === 0) {
      this._seekStart = 0;
      this._seekEnd = 0;
      return;
    }
    this._seekStart = ranges.start(0);
    this._seekEnd = ranges.end(ranges.length - 1);
  }

  /** Seconds the playhead may move within: `[0, duration]`, or the DVR window when live. */
  private _seekBounds(): [number, number] | null {
    if (this._live) {
      this._syncSeekableRange();
      return this._seekEnd > this._seekStart ? [this._seekStart, this._seekEnd] : null;
    }
    return this._duration > 0 ? [0, this._duration] : null;
  }

  private _onLoadedMetadata(): void {
    const duration = this._videoEl.duration;
    // `Infinity` = live stream; `NaN` = unknown yet (treated as no duration).
    this._live = duration === Number.POSITIVE_INFINITY;
    this._duration = Number.isFinite(duration) ? duration : 0;
    if (this._live) this._syncSeekableRange();
    this._currentTime = this._videoEl.currentTime;
    this._volume = this._videoEl.volume;
    this._playing = !this._videoEl.paused;
    void this._checkVolumeSupport();
  }

  /** New source / load(): the element is paused and reset without firing `pause`. */
  private _onEmptied(): void {
    this._playing = false;
    this._currentTime = 0;
    this._duration = 0;
    this._live = false;
    this._seekStart = 0;
    this._seekEnd = 0;
    this._seekPreviousTime = null;
    this._controlsHidden = false;
    this._clearIdleTimer();
  }

  private _onVolumeChange(): void {
    this._volume = this._videoEl.volume;
    this.muted = this._videoEl.muted;
  }

  private _onEnded(): void {
    this._playing = false;
    this._controlsHidden = false;
    this.dispatchEvent(
      new CustomEvent<VuVideoPlaybackDetail>("vu-ended", {
        detail: { currentTime: this._currentTime },
        bubbles: true,
        composed: true,
      }),
    );
  }

  private _onVolumeButtonClick(): void {
    if (this._volumeUnavailable) {
      this._toggleMute();
      return;
    }
    this._toggleVolumePopover();
  }

  private _toggleMute(): void {
    this.muted = !this.muted;
    if (this._videoEl) this._videoEl.muted = this.muted;
    this._revealControls();
    if (this._playing) this._scheduleControlsHide();
  }

  private _toggleVolumePopover(): void {
    this._volumeOpen = !this._volumeOpen;
    this._revealControls();
    if (this._playing) this._scheduleControlsHide();
  }

  private _closeVolumePopover(): void {
    if (!this._volumeOpen) return;
    this._volumeOpen = false;
  }

  private _onVolumeInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    const next = Number(input.value);
    if (!Number.isFinite(next) || !this._videoEl) return;
    this._videoEl.volume = next;
    this._volume = next;
    if (next > 0 && this.muted) {
      this.muted = false;
      this._videoEl.muted = false;
    }
    if (next === 0) {
      this.muted = true;
      this._videoEl.muted = true;
    }
    this._revealControls();
    if (this._playing) this._scheduleControlsHide();
  }

  private _onSeekKeydown(event: KeyboardEvent): void {
    const delta = { ArrowLeft: -5, ArrowDown: -5, ArrowRight: 5, ArrowUp: 5 }[event.key];
    if (delta === undefined) return;
    event.preventDefault();
    // Visual arrows follow the reading direction of the bar.
    const rtl = getComputedStyle(event.currentTarget as Element).direction === "rtl";
    const horizontal = event.key === "ArrowLeft" || event.key === "ArrowRight";
    this._seekBy(rtl && horizontal ? -delta : delta);
  }

  private _onSeekInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    const next = Number(input.value);
    if (!Number.isFinite(next) || !this._videoEl) return;
    if (this._seekPreviousTime === null) this._seekPreviousTime = this._currentTime;
    this._videoEl.currentTime = next;
    this._currentTime = next;
    this._revealControls();
  }

  private _onSeekChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    const next = Number(input.value);
    const previousTime = this._seekPreviousTime ?? this._currentTime;
    this._seekPreviousTime = null;
    if (!Number.isFinite(next) || !this._videoEl) return;
    this._videoEl.currentTime = next;
    this._currentTime = next;
    this.dispatchEvent(
      new CustomEvent<VuVideoSeekDetail>("vu-seek", {
        detail: { currentTime: next, previousTime },
        bubbles: true,
        composed: true,
      }),
    );
  }

  private async _toggleFullscreen(): Promise<void> {
    const mode = detectVideoFullscreenMode();
    if (mode === "video") {
      // Mobile WebKit: only the native <video> player can go fullscreen.
      const video = this._videoEl as WebkitVideoElement | undefined;
      if (this._fullscreen) video?.webkitExitFullscreen?.();
      else video?.webkitEnterFullscreen?.();
      return;
    }
    if (mode === "none") return;

    if (this._fullscreen) {
      await exitDocumentFullscreen();
      return;
    }

    await requestElementFullscreen(this);
  }

  private _onFullscreenChange = (): void => {
    this._fullscreen = isElementFullscreen(this);
    this._revealControls();
  };

  /** WebKit native `<video>` fullscreen (`webkitbeginfullscreen` / `webkitendfullscreen`). */
  private _onVideoFullscreenChange = (event: Event): void => {
    this._fullscreen = event.type === "webkitbeginfullscreen";
    this._revealControls();
  };

  private _onHostKeydown(event: KeyboardEvent): void {
    if (event.key === "Escape" && this._volumeOpen) {
      // Also from inside the volume popover: close it and return focus to its button.
      event.preventDefault();
      this._closeVolumePopover();
      const mute = this.renderRoot.querySelector<HTMLElement>('[part="mute"]');
      if (event.target !== this._baseEl) mute?.focus();
      return;
    }

    if (event.target !== this._baseEl) return;

    if (event.key === " " || event.key === "Enter") {
      event.preventDefault();
      this.togglePlay();
      return;
    }

    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      /* Same as the seek bar: arrows follow the bar's visual direction (mirrored in RTL). */
      const rtl = getComputedStyle(this._baseEl).direction === "rtl";
      const forward = (event.key === "ArrowRight") !== rtl;
      this._seekBy(forward ? 5 : -5);
    }
  }

  private _seekBy(delta: number): void {
    if (!this._videoEl) return;
    // Live: clamp to the DVR window; nothing seekable (no metadata / live without DVR): no-op.
    const bounds = this._seekBounds();
    if (!bounds) return;
    const previousTime = this._videoEl.currentTime;
    const next = Math.max(bounds[0], Math.min(bounds[1], previousTime + delta));
    this._videoEl.currentTime = next;
    this._currentTime = next;
    if (next !== previousTime) {
      playSkipRipple(this.renderRoot.querySelector(".skips"), next > previousTime);
    }
    this.dispatchEvent(
      new CustomEvent<VuVideoSeekDetail>("vu-seek", {
        detail: { currentTime: next, previousTime },
        bubbles: true,
        composed: true,
      }),
    );
    this._revealControls();
  }

  private _onPointerActivity(): void {
    this._revealControls();
    if (this._playing) this._scheduleControlsHide();
  }

  private _onPointerLeave(): void {
    if (this._playing) this._scheduleControlsHide();
  }

  /** Focus left a control: the hide that was skipped while it was focused may run now. */
  private _onFocusOut(): void {
    if (this._playing) this._scheduleControlsHide();
  }

  /**
   * True while keyboard focus is on one of the overlay controls. Mouse focus (a clicked Play
   * button) does not count, so pointer users keep auto-hide.
   */
  private _isFocusInControls(): boolean {
    const controls = this.renderRoot.querySelector('[part="controls"]');
    const active = getDeepActiveElement();
    if (!controls || !active || !controls.contains(active)) return false;
    try {
      return active.matches(":focus-visible");
    } catch {
      return true; // engines without :focus-visible: keep the focused control visible
    }
  }

  private _revealControls(): void {
    this._controlsHidden = false;
  }

  private _scheduleControlsHide(): void {
    if (!this.controls || !this._playing) return;
    this._clearIdleTimer();
    this._idleTimer = setTimeout(() => {
      this._idleTimer = null;
      // Never fade out a focused control (focus would become invisible); focusout reschedules.
      if (this._isFocusInControls()) return;
      this._controlsHidden = true;
      this._volumeOpen = false;
    }, CONTROLS_IDLE_MS);
  }

  private _clearIdleTimer(): void {
    if (this._idleTimer) {
      clearTimeout(this._idleTimer);
      this._idleTimer = null;
    }
  }

  private async _checkVolumeSupport(): Promise<void> {
    if (!this._videoEl || this._volumeSupportChecked || this._volumeCheckInFlight) return;
    // Overlapping probes would each restore the other's temporary volume (starts at 60 %).
    this._volumeCheckInFlight = true;
    const generation = ++this._volumeCheckGeneration;
    let supported: boolean;
    try {
      supported = await detectVideoVolumeSupport(this._videoEl);
    } finally {
      this._volumeCheckInFlight = false;
    }
    if (generation !== this._volumeCheckGeneration) return;
    this._volumeSupportChecked = true;
    this._volumeUnavailable = !supported;
    if (this._volumeUnavailable) {
      this._closeVolumePopover();
      this.setAttribute("volumeunavailable", "");
    } else {
      this.removeAttribute("volumeunavailable");
    }
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "vu-video": VuVideo;
  }
}
