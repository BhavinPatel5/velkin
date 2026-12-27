import { html, LitElement, nothing, type PropertyValues } from "lit";
import { localized } from "@lit/localize";
import { customElement, property, state } from "lit/decorators.js";
import { VuIcon } from "../icon/icon.js";
import { VuButton } from "../button/button.js";
import { ICONS } from "../internals/icon.js";
import { msg, str } from "../internals/utils/localize.js";
import { defaultTruePresenceConverter } from "../internals/utils/boolean-attribute.js";
import { playMoment } from "../internals/utils/moment.js";
import { readMotionEasing } from "../internals/utils/motion.js";
import { playShake } from "../internals/utils/shake.js";
import type { VuTurnErrorKind } from "./turn-error.types.js";
import { turnErrorStyles } from "./turn-error.style.js";
import { withComponentPresets } from "../internals/controllers/preset-controller.js";

export type { VuTurnErrorKind } from "./turn-error.types.js";

type MaybeLit = Element & { hasUpdated?: boolean };

/**
 * Joins content that is already on screen, as a turn that fails now does. In a conversation that
 * is just being shown, everything around the error is as new as the error.
 */
function joinsShownContent(el: Element): boolean {
  if (document.readyState !== "complete") return false;
  let sawNew = false;
  for (let node: Element | null = el; node; node = node.parentElement) {
    const before = node.previousElementSibling as MaybeLit | null;
    const parent = node.parentElement as MaybeLit | null;
    if (before?.hasUpdated) return true;
    if (parent?.hasUpdated) return before?.hasUpdated !== false;
    if (before?.hasUpdated === false || parent?.hasUpdated === false) sawNew = true;
  }
  return !sawNew;
}

/**
 * @element vu-turn-error
 * @summary A turn error component explaining why an agent reply failed, what to do next, and Retry.
 * @status stable
 * @since 0.1.0
 * @documentation https://velkinui.com/docs/components/turn-error
 * @dependency vu-icon
 * @dependency vu-button
 * @property {VuTurnErrorKind} kind - `rate-limit`, `auth` (key not accepted), `model` (not available), `context` (conversation too long), `network` or `unknown`. Picks the title and next step. Default: `"unknown"`.
 * @property {string} heading - Title override.
 * @property {string} hint - Next-step override.
 * @property {string} details - The provider's message, shown under "Details".
 * @property {number | null} retryAt - When retrying makes sense (ms since epoch); Retry counts down until then. Default: `null`.
 * @property {boolean} retryable - Shows Retry. Default: `true`.
 * @property {string} actionLabel - A second action, e.g. "Open settings" (fires `vu-action`).
 * @fires {CustomEvent<void>} vu-retry - Retry the turn.
 * @fires {CustomEvent<void>} vu-action - The second action was pressed.
 * @csspart base - The card.
 * @csspart details - Provider message.
 */
@customElement("vu-turn-error")
@localized()
@withComponentPresets
export class VuTurnError extends LitElement {
  static override styles = turnErrorStyles;
  static dependencies = { "vu-icon": VuIcon, "vu-button": VuButton };

  /** Why it failed. */
  @property({ type: String, reflect: true }) kind: VuTurnErrorKind = "unknown";
  /** Title override. */
  @property({ type: String }) heading = "";
  /** Next-step override. */
  @property({ type: String }) hint = "";
  /** Provider message. */
  @property({ type: String }) details = "";
  /** Retry not before. */
  @property({ attribute: false }) retryAt: number | null = null;
  /** Shows Retry. */
  @property({ type: Boolean, converter: defaultTruePresenceConverter }) retryable = true;
  /** Second action label. */
  @property({ type: String }) actionLabel = "";

  @state() private _now = Date.now();
  private _timer: ReturnType<typeof setInterval> | undefined;
  private _arrives = false;

  private get _wait(): number {
    return this.retryAt == null ? 0 : Math.max(0, Math.ceil((this.retryAt - this._now) / 1000));
  }

  protected override willUpdate(changed: PropertyValues): void {
    if (changed.has("retryAt")) {
      this._now = Date.now();
      this._sync();
    }
  }

  private _sync() {
    const tick = this.isConnected && this._wait > 0;
    if (tick && !this._timer) {
      this._timer = setInterval(() => {
        this._now = Date.now();
        if (this._wait <= 0) this._sync();
      }, 1000);
    } else if (!tick && this._timer) {
      clearInterval(this._timer);
      this._timer = undefined;
    }
  }

  override connectedCallback(): void {
    /* A shadow root this early is declarative: the page came with the error. */
    this._arrives = !this.shadowRoot && joinsShownContent(this);
    super.connectedCallback();
    this._sync();
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    if (this._timer) clearInterval(this._timer);
    this._timer = undefined;
  }

  protected override firstUpdated(): void {
    const base = this.renderRoot.querySelector<HTMLElement>('[part="base"]');
    if (this._arrives && base) playShake(base);
  }

  private _retry(e: MouseEvent) {
    /* A press with the keyboard has no click count; it stays still. */
    const icon = e.detail ? (e.currentTarget as HTMLElement).querySelector("vu-icon") : null;
    const easing = readMotionEasing(this, "snap");
    if (icon) {
      playMoment(icon, [{ transform: "none", easing }, { transform: "rotate(360deg)" }]);
    }
    this._emit("vu-retry");
  }

  private _copy(): [string, string] {
    switch (this.kind) {
      case "rate-limit":
        return [
          msg("Rate limit reached", { desc: "Turn error title." }),
          msg("The model is receiving too many requests. Wait a moment, then try again.", {
            desc: "Turn error next step.",
          }),
        ];
      case "auth":
        return [
          msg("API key not accepted", { desc: "Turn error title." }),
          msg("Check the key for this model in settings.", { desc: "Turn error next step." }),
        ];
      case "model":
        return [
          msg("Model not available", { desc: "Turn error title." }),
          msg("Choose another model, or check that this one is still offered.", {
            desc: "Turn error next step.",
          }),
        ];
      case "context":
        return [
          msg("This conversation is too long", { desc: "Turn error title." }),
          msg("Start a new chat, or remove large attachments, then try again.", {
            desc: "Turn error next step.",
          }),
        ];
      case "network":
        return [
          msg("Can't reach the model", { desc: "Turn error title." }),
          msg("Check your connection, then try again.", { desc: "Turn error next step." }),
        ];
      default:
        return [
          msg("Something went wrong", { desc: "Turn error title." }),
          msg("Try again. If it keeps happening, the details below may help.", {
            desc: "Turn error next step.",
          }),
        ];
    }
  }

  private _emit(type: "vu-retry" | "vu-action") {
    this.dispatchEvent(new CustomEvent(type, { bubbles: true, composed: true }));
  }

  /** Only the message is the alert: the countdown on Retry changes every second. */
  override render() {
    const [title, next] = this._copy();
    const wait = this._wait;
    const icon = this.kind === "rate-limit" ? ICONS.intentWarning : ICONS.intentDanger;
    return html`
      <div part="base">
        <vu-icon class="lead" icon=${icon} aria-hidden="true"></vu-icon>
        <div class="body">
          <div class="message" role="alert">
            <strong class="title">${this.heading || title}</strong>
            <p class="hint">${this.hint || next}</p>
          </div>
          ${
            this.details
              ? html`<details>
                  <summary>
                    <vu-icon
                      class="chevron"
                      icon=${ICONS.chevronRight}
                      aria-hidden="true"
                    ></vu-icon>
                    ${msg("Details", { desc: "Show the provider's error message." })}
                  </summary>
                  <pre part="details">${this.details}</pre>
                </details>`
              : nothing
          }
          ${
            this.retryable || this.actionLabel
              ? html`<div class="actions">
                  ${
                    this.retryable
                      ? html`<vu-button
                          size="sm"
                          variant="soft"
                          ?disabled=${wait > 0}
                          @click=${this._retry}
                        >
                          <vu-icon slot="start" icon=${ICONS.reset} aria-hidden="true"></vu-icon>
                          ${
                            wait > 0
                              ? msg(str`Try again in ${wait}s`, {
                                  desc: "Retry is available after a wait.",
                                })
                              : msg("Retry", { desc: "Retry chat message." })
                          }
                        </vu-button>`
                      : nothing
                  }
                  ${
                    this.actionLabel
                      ? html`<vu-button
                          size="sm"
                          variant="ghost"
                          @click=${() => this._emit("vu-action")}
                          >${this.actionLabel}</vu-button
                        >`
                      : nothing
                  }
                </div>`
              : nothing
          }
        </div>
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "vu-turn-error": VuTurnError;
  }
}
