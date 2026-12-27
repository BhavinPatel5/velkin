import { html, LitElement, nothing, type PropertyValues } from "lit";
import { localized } from "@lit/localize";
import { customElement, property, state } from "lit/decorators.js";
import { VuIcon } from "../icon/icon.js";
import { VuTextShimmer } from "../text-shimmer/text-shimmer.js";
import { ICONS } from "../internals/icon.js";
import { msg } from "../internals/utils/localize.js";
import { returnFocusFrom } from "../internals/utils/focus.js";
import { formatElapsed } from "../internals/ai/elapsed.js";
import { renderWaveBars } from "../internals/audio/wave-bars.js";
import { captureVoiceShape } from "./internals/voice-input-motion.js";
import type { VuVoiceStatus } from "./voice-input.types.js";
import { voiceInputStyles } from "./voice-input.style.js";
import { withComponentPresets } from "../internals/controllers/preset-controller.js";

export type { VuVoiceStatus } from "./voice-input.types.js";

const BARS = 28;

/**
 * @element vu-voice-input
 * @summary A dictation control: a microphone button that becomes a live recording bar with level, time and the transcript so far.
 * @status stable
 * @since 0.1.0
 * @documentation https://velkinui.com/docs/components/voice-input
 * @dependency vu-icon
 * @dependency vu-text-shimmer
 * @property {VuVoiceStatus} status - `idle`, `listening`, `processing` (transcribing) or `error`. The host records and transcribes. Default: `"idle"`.
 * @property {number} level - Input level 0–1 while listening; each update adds a bar to the waveform. Default: `0`.
 * @property {string} transcript - Text heard so far, shown while listening.
 * @property {number | null} startedAt - Recording start (ms since epoch) for the timer. Default: `null`.
 * @property {string} errorText - Shown with `status="error"`.
 * @property {string} label - Accessible name of the microphone button. Default: localized "Dictate".
 * @fires {CustomEvent<void>} vu-start - Start listening (microphone pressed).
 * @fires {CustomEvent<void>} vu-stop - Finish and use what was heard (check button or Enter).
 * @fires {CustomEvent<void>} vu-cancel - Discard the recording (close button or Escape).
 * @csspart base - The button or recording bar.
 * @csspart wave - Level bars.
 * @csspart transcript - Text heard so far.
 */
@customElement("vu-voice-input")
@localized()
@withComponentPresets
export class VuVoiceInput extends LitElement {
  static override styles = voiceInputStyles;
  static dependencies = { "vu-icon": VuIcon, "vu-text-shimmer": VuTextShimmer };

  /** Dictation state. */
  @property({ type: String, reflect: true }) status: VuVoiceStatus = "idle";
  /** Input level 0–1. */
  @property({ type: Number }) level = 0;
  /** Text heard so far. */
  @property({ type: String }) transcript = "";
  /** Recording start. */
  @property({ attribute: false }) startedAt: number | null = null;
  /** Error message. */
  @property({ type: String }) errorText = "";
  /** Microphone button name. */
  @property({ type: String }) label = "";

  @state() private _levels: number[] = Array.from({ length: BARS }, () => 0);
  @state() private _now = Date.now();
  private _timer: ReturnType<typeof setInterval> | undefined;
  private _playShape: (() => void) | null = null;

  protected override willUpdate(changed: PropertyValues): void {
    if (changed.has("status")) {
      if (this.hasUpdated) this._playShape = captureVoiceShape(this);
      if (this.shadowRoot?.activeElement) this._hadFocus = true;
      if (this.status === "listening") this._levels = Array.from({ length: BARS }, () => 0);
      this._sync();
    }
    if (changed.has("level") && this.status === "listening") {
      this._levels = [...this._levels.slice(1), Math.max(0, Math.min(1, this.level))];
    }
  }

  protected override updated(changed: PropertyValues): void {
    this._playShape?.();
    this._playShape = null;
    /* Keep focus with the control as it changes shape (button → recording bar → button). */
    if (changed.has("status") && this._hadFocus && this.status !== "processing") {
      this._hadFocus = false;
      const next = this.status === "listening" ? ".stop" : ".mic";
      returnFocusFrom(this, this.renderRoot.querySelector<HTMLElement>(next));
    }
  }

  /** Focus was inside when the control changed shape; kept while transcribing, which has no button. */
  private _hadFocus = false;

  private _sync() {
    const tick = this.isConnected && this.status === "listening";
    if (tick && !this._timer) {
      this._now = Date.now();
      this._timer = setInterval(() => (this._now = Date.now()), 1000);
    } else if (!tick && this._timer) {
      clearInterval(this._timer);
      this._timer = undefined;
    }
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this._sync();
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    if (this._timer) clearInterval(this._timer);
    this._timer = undefined;
  }

  private _emit(type: "vu-start" | "vu-stop" | "vu-cancel") {
    this.dispatchEvent(new CustomEvent(type, { bubbles: true, composed: true }));
  }

  private _onKey = (e: KeyboardEvent) => {
    if (this.status !== "listening") return;
    if (e.key === "Escape") {
      e.preventDefault();
      this._emit("vu-cancel");
    } else if (e.key === "Enter" && !(e.target as Element).closest("button")) {
      e.preventDefault();
      this._emit("vu-stop");
    }
  };

  private _live(): string {
    switch (this.status) {
      case "listening":
        return msg("Listening", { desc: "Dictation started." });
      case "processing":
        return msg("Transcribing", { desc: "Dictation is being transcribed." });
      case "error":
        return this.errorText || msg("Couldn't hear that", { desc: "Dictation failed." });
      default:
        return "";
    }
  }

  override render() {
    const live = html`<span class="visually-hidden" role="status">${this._live()}</span>`;
    if (this.status === "idle" || this.status === "error") {
      const name = this.label || msg("Dictate", { desc: "Start voice input." });
      return html`<span class="wrap">
        <button
          type="button"
          part="base"
          class="mic"
          aria-label=${name}
          title=${name}
          @click=${() => this._emit("vu-start")}
        >
          <vu-icon icon=${ICONS.mic} aria-hidden="true"></vu-icon>
        </button>
        ${
          this.status === "error"
            ? html`<span class="error" aria-hidden="true">${this.errorText || this._live()}</span>`
            : nothing
        }
        ${live}
      </span>`;
    }
    if (this.status === "processing") {
      return html`<span part="base" class="bar processing">
        <vu-text-shimmer
          >${msg("Transcribing…", { desc: "Dictation is being transcribed." })}</vu-text-shimmer
        >
        ${live}
      </span>`;
    }
    const elapsed = this.startedAt != null ? formatElapsed(this._now - this.startedAt) : "";
    return html`<span part="base" class="bar" @keydown=${this._onKey}>
      <button
        type="button"
        class="round cancel"
        aria-label=${msg("Cancel Dictation", { desc: "Discard voice input." })}
        title=${msg("Cancel", { desc: "Cancel action on mobile date picker sheet." })}
        @click=${() => this._emit("vu-cancel")}
      >
        <vu-icon icon=${ICONS.close} aria-hidden="true"></vu-icon>
      </button>
      <span class="middle">
        ${
          this.transcript
            ? html`<span part="transcript">${this.transcript}</span>`
            : html`<span part="wave" aria-hidden="true"
                >${renderWaveBars(this._levels, 0.18)}</span
              >`
        }
      </span>
      ${elapsed ? html`<span class="time">${elapsed}</span>` : nothing}
      <button
        type="button"
        class="round stop"
        aria-label=${msg("Finish Dictation", { desc: "Use the voice input." })}
        title=${msg("Done", { desc: "Agent plan status: done." })}
        @click=${() => this._emit("vu-stop")}
      >
        <vu-icon icon=${ICONS.check} aria-hidden="true"></vu-icon>
      </button>
      ${live}
    </span>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "vu-voice-input": VuVoiceInput;
  }
}
