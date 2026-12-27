import { html, LitElement, nothing, type PropertyValues } from "lit";
import { localized } from "@lit/localize";
import { customElement, property, state } from "lit/decorators.js";
import { VuIcon } from "../icon/icon.js";
import { VuTextShimmer } from "../text-shimmer/text-shimmer.js";
import { ICONS } from "../internals/icon.js";
import { msg } from "../internals/utils/localize.js";
import { defaultTruePresenceConverter } from "../internals/utils/boolean-attribute.js";
import { WorkMark, workMarkStyles } from "../internals/ai/work-mark.js";
import { formatElapsed } from "../internals/ai/elapsed.js";
import { SESSION_MARK, isSessionActive } from "../internals/ai/session-mark.js";
import { RollingText } from "../internals/controllers/rolling-text.js";
import { digitStyles } from "../internals/styles/rolling-digits.css.js";
import { captureLabelSwap, labelSwapStyles } from "../internals/controllers/label-swap.js";
import type { VuSessionStatusValue } from "./session-status.types.js";
import { sessionStatusStyles } from "./session-status.style.js";
import { withComponentPresets } from "../internals/controllers/preset-controller.js";

export type { VuSessionState, VuSessionStatusValue } from "./session-status.types.js";

const MARK = SESSION_MARK;
const isActive = isSessionActive;

/**
 * @element vu-session-status
 * @summary A session status component showing what an agent is doing, for how long, with Stop.
 * @status stable
 * @since 0.1.0
 * @documentation https://velkinui.com/docs/components/session-status
 * @dependency vu-icon
 * @dependency vu-text-shimmer
 * @property {VuSessionStatusValue} status - `idle`, `thinking`, `running`, `waiting` (for the user), `complete`, `stopped`, `error`. Default: `"idle"`.
 * @property {string} label - What is happening, e.g. "Running npm test"; defaults to a word for the status.
 * @property {number | null} startedAt - Start time (ms since epoch); the elapsed time counts up while active. Default: `null`.
 * @property {number | null} endedAt - End time (ms since epoch) of a finished session; the elapsed time stops there. Without it, a session that was already finished when first shown has no time. Default: `null`.
 * @property {boolean} stoppable - Shows Stop while active. Default: `true`.
 * @fires {CustomEvent<void>} vu-stop - The user asked to stop the session.
 * @csspart base - The pill.
 * @csspart label - Activity text.
 * @csspart elapsed - Elapsed time.
 * @csspart stop - Stop button.
 */
@customElement("vu-session-status")
@localized()
@withComponentPresets
export class VuSessionStatus extends LitElement {
  static override styles = [workMarkStyles, digitStyles, labelSwapStyles, sessionStatusStyles];
  static dependencies = { "vu-icon": VuIcon, "vu-text-shimmer": VuTextShimmer };

  /** Session state. */
  @property({ type: String, reflect: true }) status: VuSessionStatusValue = "idle";
  /** What is happening. */
  @property({ type: String }) label = "";
  /** Start time in ms since epoch. */
  @property({ attribute: false }) startedAt: number | null = null;
  /** End time in ms since epoch, for a finished session. */
  @property({ attribute: false }) endedAt: number | null = null;
  /** Shows Stop while active. */
  @property({ type: Boolean, converter: defaultTruePresenceConverter }) stoppable = true;

  @state() private _now = Date.now();
  /** When this element saw the session finish. */
  @state() private _seenEnd: number | null = null;
  private _timer: ReturnType<typeof setInterval> | undefined;

  private readonly _mark = new WorkMark(this);
  private readonly _clock = new RollingText(this);
  private _minute = 0;
  /** Changes the label in place; set for the running update only. */
  private _playLabel: (() => void) | null = null;

  private _word(): string {
    switch (this.status) {
      case "thinking":
        return msg("Thinking", { desc: "AI reasoning label while the model is thinking." });
      case "running":
        return msg("Working", { desc: "Agent status." });
      case "waiting":
        return msg("Waiting for you", { desc: "Agent status: needs the user's input." });
      case "complete":
        return msg("Done", { desc: "Agent plan status: done." });
      case "stopped":
        return msg("Stopped", { desc: "Agent plan status: stopped." });
      case "error":
        return msg("Failed", { desc: "Step status: failed." });
      default:
        return msg("Ready", { desc: "Agent status: idle." });
    }
  }

  protected override willUpdate(changed: PropertyValues): void {
    if (changed.has("status") || changed.has("startedAt")) {
      const active = isActive(this.status);
      const prev = changed.get("status") as VuSessionStatusValue | undefined;
      if (active) this._seenEnd = null;
      else if (prev && isActive(prev)) this._seenEnd = Date.now();
      else if (changed.has("startedAt")) this._seenEnd = null; // another session
      this._sync(active);
    }
    this._playLabel =
      this.hasUpdated && this._labelChanges(changed)
        ? captureLabelSwap(this.renderRoot.querySelector<HTMLElement>('[part="label"]'))
        : null;
  }

  protected override updated(): void {
    this._playLabel?.();
    this._playLabel = null;
  }

  private _labelChanges(changed: PropertyValues): boolean {
    const shown = this.renderRoot.querySelector(".words")?.textContent?.trim();
    return (
      (changed.has("status") || changed.has("label")) && shown !== (this.label || this._word())
    );
  }

  private _sync(active: boolean) {
    const tick =
      active && this.startedAt != null && this.isConnected && document.visibilityState !== "hidden";
    if (tick && !this._timer) {
      this._now = Date.now();
      this._timer = setInterval(() => (this._now = Date.now()), 1000);
    } else if (!tick && this._timer) {
      clearInterval(this._timer);
      this._timer = undefined;
    }
  }

  private readonly _onVisibility = () => this._sync(isActive(this.status));

  override connectedCallback(): void {
    super.connectedCallback();
    this._sync(isActive(this.status));
    document.addEventListener("visibilitychange", this._onVisibility);
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    document.removeEventListener("visibilitychange", this._onVisibility);
    if (this._timer) clearInterval(this._timer);
    this._timer = undefined;
  }

  private _stop() {
    this.dispatchEvent(new CustomEvent("vu-stop", { bubbles: true, composed: true }));
  }

  override render() {
    const active = isActive(this.status);
    const text = this.label || this._word();
    const end = active ? this._now : (this.endedAt ?? this._seenEnd);
    const elapsed =
      this.startedAt != null && end != null && this.status !== "idle"
        ? formatElapsed(end - this.startedAt)
        : "";
    /* Only the minutes roll: digits that move every second would never let the eye rest. */
    const minute = end == null ? 0 : Math.floor((end - (this.startedAt ?? 0)) / 60_000);
    const digits = this._clock.render(elapsed, undefined, minute === this._minute + 1);
    this._minute = minute;
    const shimmer = this.status === "thinking" || this.status === "running";
    const showStop = active && this.stoppable;
    return html`
      <div part="base" class=${showStop ? "has-stop" : ""}>
        <span class="run-mark">${this._mark.render(MARK[this.status])}</span>
        <span part="label" class="label-swap"
          ><span class="words"
            >${shimmer ? html`<vu-text-shimmer>${text}</vu-text-shimmer>` : text}</span
          ></span
        >
        ${
          elapsed
            ? html`<span part="elapsed" ?data-rolling=${this._clock.active}
                >${digits}${elapsed}</span
              >`
            : nothing
        }
        ${
          showStop
            ? html`<button
                type="button"
                part="stop"
                aria-label=${msg("Stop", { desc: "Stop an agent session." })}
                title=${msg("Stop", { desc: "Stop an agent session." })}
                @click=${this._stop}
              >
                <vu-icon icon=${ICONS.stop} aria-hidden="true"></vu-icon>
              </button>`
            : nothing
        }
        <span class="visually-hidden" role="status">${text}</span>
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "vu-session-status": VuSessionStatus;
  }
}
