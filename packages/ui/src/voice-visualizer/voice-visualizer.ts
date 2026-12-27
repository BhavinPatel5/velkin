import { html, LitElement, type PropertyValues } from "lit";
import { localized } from "@lit/localize";
import { customElement, property, state } from "lit/decorators.js";
import { styleMap } from "lit/directives/style-map.js";
import { clampLevel, StreamLevelMeter } from "../internals/audio/stream-level.js";
import { withComponentPresets } from "../internals/controllers/preset-controller.js";
import { msg } from "../internals/utils/localize.js";
import {
  prefersReducedMotion,
  readMotionDurationMs,
  readMotionEasing,
} from "../internals/utils/motion.js";
import { voiceVisualizerStyles } from "./voice-visualizer.style.js";
import type {
  VuVoiceVisualizerColor,
  VuVoiceVisualizerSize,
  VuVoiceVisualizerState,
} from "./voice-visualizer.types.js";

export type {
  VuVoiceVisualizerColor,
  VuVoiceVisualizerSize,
  VuVoiceVisualizerState,
} from "./voice-visualizer.types.js";

/** Bars on each side of the middle one. */
const REACH = 2;
const BARS = Array.from({ length: REACH * 2 + 1 }, (_, i) => Math.abs(i - REACH));

const BLEND_ID = "vu-visualizer-blend";

/**
 * @element vu-voice-visualizer
 *
 * @summary A voice visualizer component that shows whether an agent is listening, thinking or speaking.
 *
 * @status stable
 * @since 0.1.0
 *
 * @documentation https://velkinui.com/docs/components/voice-visualizer
 *
 * @property {VuVoiceVisualizerState} state - `idle`, `connecting`, `listening`, `thinking` or `speaking`. Default: `"idle"`.
 * @property {number} level - Loudness 0–1 of whoever is talking; moves the bars while listening and speaking. Default: `0`.
 * @property {MediaStream | null} stream - Live sound to measure instead of `level`: the microphone while listening, the agent while speaking. Never stopped. Default: `null`.
 * @property {VuVoiceVisualizerSize} size - Height: 24, 56 or 112px. Default: `"md"`.
 * @property {VuVoiceVisualizerColor} color - Colour of the agent's bars. Default: `"primary"`.
 * @property {string} label - What is happening, for screen readers; defaults to a word for the state.
 *
 * @csspart base - The row of bars.
 *
 * @cssproperty --voice-visualizer-size - Height.
 * @cssproperty --voice-visualizer-color - Colour of the agent's bars.
 */
@customElement("vu-voice-visualizer")
@localized()
@withComponentPresets
export class VuVoiceVisualizer extends LitElement {
  static override styles = voiceVisualizerStyles;

  /** What the agent is doing. */
  @property({ type: String, reflect: true }) state: VuVoiceVisualizerState = "idle";
  /** Loudness 0–1 of whoever is talking. */
  @property({ type: Number, hasChanged: () => true }) level = 0;
  /** Live sound to measure instead of `level`. */
  @property({ attribute: false }) stream: MediaStream | null = null;
  /** Height of the figure. */
  @property({ type: String, reflect: true }) size: VuVoiceVisualizerSize = "md";
  /** Colour of the agent's bars. */
  @property({ type: String, reflect: true }) color: VuVoiceVisualizerColor = "primary";
  /** What is happening, for screen readers. */
  @property({ type: String }) label = "";

  /** Latest level first: the middle bar shows it and the next ones follow, like a ripple. */
  @state() private _trail: number[] = [];

  private readonly _meter = new StreamLevelMeter((level) => this._push(level));

  private get _talking(): boolean {
    return this.state === "listening" || this.state === "speaking";
  }

  override connectedCallback(): void {
    super.connectedCallback();
    if (this.hasUpdated) this._measure();
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this._meter.set(null);
  }

  private _blends: (() => void)[] = [];

  /** The loop of the last state stops anywhere: each bar moves on from there. */
  private _captureBlends(): (() => void)[] {
    if (prefersReducedMotion()) return [];
    return [...this.renderRoot.querySelectorAll<HTMLElement>(".bar")].flatMap((bar) => {
      const { translate, opacity } = getComputedStyle(bar);
      const lifted = Number.parseFloat(translate?.split(" ")[1] ?? "") || 0;
      if (typeof bar.animate !== "function" || (!lifted && Number(opacity || 1) === 1)) return [];
      return () => {
        for (const a of bar.getAnimations?.() ?? []) if (a.id === BLEND_ID) a.cancel();
        bar.animate([{ translate, opacity }, {}], {
          id: BLEND_ID,
          duration: readMotionDurationMs(bar, "slow"),
          easing: readMotionEasing(bar, "interactive"),
        });
      };
    });
  }

  protected override willUpdate(changed: PropertyValues): void {
    if (changed.has("state") && this.hasUpdated) this._blends = this._captureBlends();
    /* Without a stream nothing would bring the last level back down. */
    if (changed.has("state") || (changed.has("stream") && !this.stream)) this._trail = [];
    if (changed.has("level") && this._talking) this._push(this.level);
  }

  protected override updated(changed: PropertyValues): void {
    for (const play of this._blends.splice(0)) play();
    if (changed.has("stream") || changed.has("state")) this._measure();
  }

  private _measure(): void {
    /* Under reduced motion the figure is still, so there is nothing to measure. */
    const live = this.isConnected && this._talking && !prefersReducedMotion();
    this._meter.set(live ? this.stream : null);
  }

  private _push(level: number): void {
    this._trail = [clampLevel(level), ...this._trail.slice(0, REACH)];
  }

  private _text(): string {
    switch (this.state) {
      case "connecting":
        return msg("Connecting", { desc: "Voice agent state." });
      case "listening":
        return msg("Listening", { desc: "Dictation started." });
      case "thinking":
        return msg("Thinking", { desc: "AI reasoning label while the model is thinking." });
      case "speaking":
        return msg("Speaking", { desc: "Voice agent state." });
      default:
        return msg("Idle", { desc: "Voice agent state: not in a conversation." });
    }
  }

  override render() {
    const text = this.label.trim() || this._text();
    return html`<div part="base" role="img" aria-label=${text}>
        ${BARS.map(
          (distance, i) =>
            html`<span
              class="bar"
              style=${styleMap({
                "--i": String(i),
                "--d": String(distance),
                "--l": (this._trail[distance] ?? 0).toFixed(3),
              })}
            ></span>`,
        )}
      </div>
      <span class="visually-hidden" role="status"
        >${/* Not announced over the agent's own voice. */ this.state === "speaking" ? "" : text}</span
      >`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "vu-voice-visualizer": VuVoiceVisualizer;
  }
}
