import { html, LitElement, nothing, type PropertyValues } from "lit";
import { localized } from "@lit/localize";
import { customElement, property, state } from "lit/decorators.js";
import { classMap } from "lit/directives/class-map.js";
import { guard } from "lit/directives/guard.js";
import { styleMap } from "lit/directives/style-map.js";
import { when } from "lit/directives/when.js";
import { resamplePeaks } from "../internals/audio/peaks.js";
import { clampLevel, StreamLevelMeter } from "../internals/audio/stream-level.js";
import { renderWaveBars } from "../internals/audio/wave-bars.js";
import { ElementWidthController } from "../internals/controllers/element-width.js";
import { withComponentPresets } from "../internals/controllers/preset-controller.js";
import { fractionFromPointer } from "../internals/styles/value-thumb.css.js";
import { resolveIsRtl } from "../internals/utils/dir.js";
import { msg, str } from "../internals/utils/localize.js";
import { staggerEnter } from "../internals/utils/stagger.js";
import { formatVideoTime } from "../video/internals/video-format.js";
import { waveformStyles } from "./waveform.style.js";
import type { VuWaveformSeekDetail, VuWaveformSize } from "./waveform.types.js";

export { computePeaks } from "../internals/audio/peaks.js";
export type { VuWaveformSeekDetail, VuWaveformSize } from "./waveform.types.js";

/** Bars drawn before the width is known (server render, first paint). */
const UNMEASURED_BARS = 48;
const MAX_BARS = 400;

/** Position reports this far apart (ms) are steps of a playing sound; the paint fills them in.
    Closer ones move smoothly by themselves, and after a longer pause it is a new position. */
const PLAY_STEP_MS = [100, 1500] as const;
/** Fastest playback that still counts as playing rather than as a jump. */
const MAX_RATE = 4;

/**
 * @element vu-waveform
 *
 * @summary A waveform component that shows live sound levels or a recording you can seek in.
 *
 * @status stable
 * @since 0.1.0
 *
 * @documentation https://velkinui.com/docs/components/waveform
 *
 * @property {number[] | null} peaks - Loudness outline of a recording, 0–1 per entry; any length, fitted to the width. An empty list draws a plain line. `null` shows live levels. Default: `null`.
 * @property {number} currentTime - Playback position in seconds. Default: `0`.
 * @property {number} duration - Length of the recording in seconds; `0` when unknown. Default: `0`.
 * @property {number} progress - Position as 0–1, used without a `duration`. Default: `0`.
 * @property {boolean} seekable - Lets people move the playhead with the pointer or the keyboard. Default: `false`.
 * @property {boolean} disabled - Blocks seeking. Default: `false`.
 * @property {number} level - Live level, 0–1; each assignment adds a bar at the end. Default: `0`.
 * @property {MediaStream | null} stream - Live sound to measure instead of `level`. The stream stays yours: it is never stopped. Default: `null`.
 * @property {string} label - Accessible name. Default: localized "Seek" or "Audio waveform".
 * @property {VuWaveformSize} size - Height: 24, 40 or 64px. Default: `"md"`.
 *
 * @method clear - Removes the live bars.
 *
 * @fires {CustomEvent<VuWaveformSeekDetail>} vu-input - The playhead moves while dragging.
 * @fires {CustomEvent<VuWaveformSeekDetail>} vu-seek - A new position was chosen, by pointer or key.
 *
 * @csspart base - The box.
 * @csspart bars - The bars.
 * @csspart rail - Plain line, drawn when `peaks` is empty.
 * @csspart playhead - Position marker.
 *
 * @cssproperty --waveform-size - Height.
 * @cssproperty --waveform-color - Live bars and the played part.
 * @cssproperty --waveform-track - The part still to play.
 */
@customElement("vu-waveform")
@localized()
@withComponentPresets
export class VuWaveform extends LitElement {
  static override styles = waveformStyles;

  static override shadowRootOptions = { ...LitElement.shadowRootOptions, delegatesFocus: true };

  /** Loudness outline of a recording; `null` shows live levels. */
  @property({ attribute: false }) peaks: number[] | null = null;
  /** Playback position in seconds. */
  @property({ type: Number }) currentTime = 0;
  /** Length in seconds; `0` when unknown. */
  @property({ type: Number }) duration = 0;
  /** Position as 0–1, used without a `duration`. */
  @property({ type: Number }) progress = 0;
  /** Lets people move the playhead. */
  @property({ type: Boolean, reflect: true }) seekable = false;
  /** Blocks seeking. */
  @property({ type: Boolean, reflect: true }) disabled = false;
  /** Live level, 0–1; each assignment adds a bar. */
  @property({ type: Number, hasChanged: () => true }) level = 0;
  /** Live sound to measure instead of `level`. */
  @property({ attribute: false }) stream: MediaStream | null = null;
  /** Accessible name. */
  @property({ type: String }) label = "";
  /** Height of the bars. */
  @property({ type: String, reflect: true }) size: VuWaveformSize = "md";

  @state() private _count = UNMEASURED_BARS;
  /** Position under the pointer while dragging, 0–1. */
  @state() private _dragAt: number | null = null;
  @state() private _levels: number[] = [];

  private _bars: number[] = [];
  /** Peaks arrived after the first paint: their bars rise, once. */
  private _rise: "waiting" | "play" | "done" = "waiting";
  /** Time the played part takes to its new place (ms); 0 for a seek, a drag or a jump. */
  private _fillMs = 0;
  private _movedAt = 0;
  private _shownAt = 0;
  private _seeked = false;
  private _pointer: number | null = null;
  private readonly _meter = new StreamLevelMeter((level) => this._push(level));
  private readonly _width = new ElementWidthController(this, (width) => {
    const css = getComputedStyle(this);
    const px = (name: string, fallback: number) =>
      Number.parseFloat(css.getPropertyValue(name)) || fallback;
    const gap = px("--wave-bar-gap", 2);
    const fit = Math.floor((width + gap) / (px("--wave-bar-size", 3) + gap));
    if (width > 0) this._count = Math.min(MAX_BARS, Math.max(1, fit));
  });

  private get _length(): number {
    return Number.isFinite(this.duration) && this.duration > 0 ? this.duration : 0;
  }

  private get _at(): number {
    if (this._dragAt !== null) return this._dragAt;
    return clampLevel(this._length ? this.currentTime / this._length : this.progress);
  }

  override connectedCallback(): void {
    super.connectedCallback();
    if (this.hasUpdated) this._measure();
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this._meter.set(null);
    this._pointer = null;
    this._dragAt = null;
  }

  protected override willUpdate(changed: PropertyValues): void {
    /* A slider that was turned off gets no end of the drag. */
    if (this._pointer !== null && (this.disabled || !this.seekable || !this.peaks)) {
      this._pointer = null;
      this._dragAt = null;
    }
    if (changed.has("level") && (this.hasUpdated || this.level)) this._push(this.level);
    if (changed.has("peaks") || changed.has("_count") || (!this.peaks && changed.has("_levels"))) {
      this._bars = this.peaks ? resamplePeaks(this.peaks, this._count) : this._liveBars();
    }
    if (this._rise === "waiting" && this.peaks?.length) {
      this._rise = this.hasUpdated ? "play" : "done";
    }
    this._timeFill();
  }

  protected override updated(changed: PropertyValues): void {
    if (changed.has("stream") || changed.has("peaks")) this._measure();
    if (this._rise !== "play") return;
    this._rise = "done";
    staggerEnter(this.renderRoot.querySelectorAll('[part="bars"] > span'), {
      scope: this,
      hiddenFrame: { transform: "scaleY(0)" },
    });
  }

  /** Playback that is reported a few times a second fills smoothly from report to report. */
  private _timeFill(): void {
    const at = this._at;
    const moved = at - this._shownAt;
    const seeked = this._seeked || this._pointer !== null;
    this._seeked = false;
    if (!moved) {
      if (seeked) this._fillMs = 0;
      return;
    }
    const now = performance.now();
    const gap = now - this._movedAt;
    const [min, max] = PLAY_STEP_MS;
    const most = this._length ? ((gap / 1000) * MAX_RATE) / this._length : 0.05;
    const plays = !seeked && moved > 0 && gap >= min && gap <= max && moved <= most;
    this._fillMs = plays ? Math.round(gap) : 0;
    this._movedAt = now;
    this._shownAt = at;
  }

  /** Removes the live bars. */
  clear(): void {
    this._levels = [];
  }

  private _measure(): void {
    this._meter.set(this.isConnected && !this.peaks ? this.stream : null);
  }

  private _push(level: number): void {
    this._levels = [...this._levels.slice(1 - MAX_BARS), clampLevel(level)];
  }

  /** The newest levels at the end, with silence before the first one. */
  private _liveBars(): number[] {
    const recent = this._levels.slice(-this._count);
    return [...new Array<number>(this._count - recent.length).fill(0), ...recent];
  }

  private _emit(type: "vu-input" | "vu-seek", progress: number): void {
    const currentTime = this._length ? progress * this._length : null;
    this._seeked = true;
    if (type === "vu-seek") {
      this.progress = progress;
      if (currentTime !== null) this.currentTime = currentTime;
    }
    this.dispatchEvent(
      new CustomEvent<VuWaveformSeekDetail>(type, {
        detail: { progress, currentTime },
        bubbles: true,
        composed: true,
      }),
    );
  }

  private _fraction(event: PointerEvent): number {
    const track = (event.currentTarget as HTMLElement).firstElementChild!;
    const dir = resolveIsRtl(this) ? -1 : 1;
    return fractionFromPointer(event.clientX, track.getBoundingClientRect(), 0, dir);
  }

  private _onPointerDown = (event: PointerEvent): void => {
    if (this.disabled || event.button > 0 || this._pointer !== null) return;
    event.preventDefault();
    const box = event.currentTarget as HTMLElement;
    box.querySelector("input")?.focus({ preventScroll: true });
    try {
      box.setPointerCapture?.(event.pointerId);
    } catch {
      /* A synthetic pointer cannot be captured. */
    }
    this._pointer = event.pointerId;
    this._dragAt = this._fraction(event);
    this._emit("vu-input", this._dragAt);
  };

  private _onPointerMove = (event: PointerEvent): void => {
    if (event.pointerId !== this._pointer) return;
    this._dragAt = this._fraction(event);
    this._emit("vu-input", this._dragAt);
  };

  private _onPointerEnd = (event: PointerEvent): void => {
    if (event.pointerId !== this._pointer) return;
    const at = this._dragAt;
    this._pointer = null;
    this._dragAt = null;
    /* A cancelled drag (a scroll took over) goes back to where playback is. */
    if (event.type === "pointerup" && at !== null) this._emit("vu-seek", at);
  };

  private _onKeyDown = (event: KeyboardEvent): void => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    /* 5% of the recording per arrow, but never more than 5 seconds. */
    const step = this._length ? Math.min(5 / this._length, 0.05) : 0.05;
    const forward = resolveIsRtl(this) ? "ArrowLeft" : "ArrowRight";
    const moves: Record<string, number> = {
      ArrowLeft: -step,
      ArrowRight: -step,
      [forward]: step,
      ArrowDown: -step,
      ArrowUp: step,
      PageDown: -0.1,
      PageUp: 0.1,
      Home: -1,
      End: 1,
    };
    const move = moves[event.key];
    if (move === undefined) return;
    event.preventDefault();
    this._emit("vu-seek", clampLevel(this._at + move));
  };

  /** Screen readers on touch devices change the native slider directly. */
  private _onInput = (event: Event): void => {
    event.stopPropagation();
    this._emit("vu-seek", clampLevel(Number((event.target as HTMLInputElement).value)));
  };

  private _renderSlider() {
    const at = this._at;
    const percent = Math.round(at * 100);
    const now = formatVideoTime(at * this._length);
    const end = formatVideoTime(this._length);
    return html`<input
      type="range"
      min="0"
      max="1"
      step="any"
      .value=${String(at)}
      ?disabled=${this.disabled}
      aria-label=${
        this.label.trim() || msg("Seek", { desc: "Accessible name for the video seek slider." })
      }
      aria-valuetext=${
        this._length
          ? msg(str`${now} of ${end}`, {
              id: "vu-waveform-position",
              desc: "Playback position, e.g. '0:12 of 1:30'.",
            })
          : `${percent}%`
      }
      @input=${this._onInput}
      @change=${(e: Event) => e.stopPropagation()}
      @keydown=${this._onKeyDown}
    />`;
  }

  override render() {
    const recorded = !!this.peaks;
    const plain = recorded && !this.peaks!.length;
    const seekable = recorded && this.seekable;
    const at = this._at;
    const name =
      this.label.trim() ||
      msg("Audio waveform", { desc: "Accessible name of a picture of sound levels." });
    return html`<div
      part="base"
      class=${classMap({ live: !recorded, recorded, plain, seekable, playing: this._fillMs > 0 })}
      style=${styleMap(
        recorded
          ? {
              "--p": at.toFixed(4),
              "--n": String(this._bars.length),
              "--fill-time": this._fillMs ? `${this._fillMs}ms` : undefined,
            }
          : {},
      )}
      role=${seekable ? nothing : "img"}
      aria-label=${seekable ? nothing : name}
      @pointerdown=${seekable ? this._onPointerDown : nothing}
      @pointermove=${seekable ? this._onPointerMove : nothing}
      @pointerup=${seekable ? this._onPointerEnd : nothing}
      @pointercancel=${seekable ? this._onPointerEnd : nothing}
    >
      ${when(
        plain,
        () => html`<div part="rail"><div class="fill"></div></div>`,
        () =>
          html`<div part="bars">
            ${guard([this._bars, recorded], () => renderWaveBars(this._bars, 0, recorded))}
          </div>`,
      )}
      ${when(
        recorded && (seekable || at > 0),
        () => html`<div class="playhead"><span part="playhead"></span></div>`,
      )}
      ${when(seekable, () => this._renderSlider())}
    </div>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "vu-waveform": VuWaveform;
  }
}
