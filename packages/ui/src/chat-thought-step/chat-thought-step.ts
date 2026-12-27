import { html, LitElement, nothing, type PropertyValues } from "lit";
import { localized } from "@lit/localize";
import { customElement, property, state } from "lit/decorators.js";
import type { VuChatSize } from "../internals/ai/chat-types.js";
import {
  isRunInterrupted,
  resolveStepMark,
  stepStatusText,
  type VuRunStatus,
  type VuStepStatus,
} from "../internals/ai/step-mark.js";
import { WorkMark } from "../internals/ai/work-mark.js";
import { chatThoughtStepStyles } from "./chat-thought-step.style.js";
import { withComponentPresets } from "../internals/controllers/preset-controller.js";

export type { VuChatSize, VuStepStatus, VuRunStatus } from "./chat-thought-step.types.js";

/**
 * @element vu-chat-thought-step
 * @summary A chat thought step component for one step of an agent's reasoning.
 * @status stable
 * @since 0.1.0
 * @documentation https://velkinui.com/docs/components/chat-thought-step
 * @slot - Step title (or rich content after `heading`).
 * @slot description - Secondary text under the title.
 * @property {VuStepStatus | ""} status - Step state; empty draws a neutral dot. Default: `""`.
 * @property {string} heading - Step title when the default slot is empty.
 * @property {string} description - Secondary text when the `description` slot is empty.
 * @property {VuChatSize} size - Density; set by the parent chain. Default: `"md"`.
 * @csspart base - Row (lane + body).
 * @csspart lane - Indicator lane (mark and connector).
 * @csspart body - Text column.
 * @csspart title - Step title.
 * @csspart description - Secondary text.
 */
@customElement("vu-chat-thought-step")
@localized()
@withComponentPresets
export class VuChatThoughtStep extends LitElement {
  static override styles = chatThoughtStepStyles;

  /** Step state; empty draws a neutral dot. */
  @property({ type: String, reflect: true }) status: VuStepStatus | "" = "";
  /** Step title when the default slot is empty. */
  @property({ type: String }) heading = "";
  /** Secondary text when the `description` slot is empty. */
  @property({ type: String }) description = "";
  /** Density; set by the parent chain. */
  @property({ type: String, reflect: true }) size: VuChatSize = "md";

  /** Run state of the parent chain (an active step reads as interrupted once the run ended early). */
  @state() runStatus: VuRunStatus = "complete";

  private readonly _mark = new WorkMark(this);
  @state() private _hasDescription = false;
  /** Hidden by the run, not by the app. */
  private _skipped = false;

  override connectedCallback(): void {
    super.connectedCallback();
    if (!this.hasAttribute("role")) this.setAttribute("role", "listitem");
  }

  protected override updated(changed: PropertyValues<this>): void {
    if (changed.has("status") || changed.has("runStatus")) {
      const current = this.status === "active" && !isRunInterrupted(this.runStatus);
      if (current) this.setAttribute("aria-current", "step");
      else this.removeAttribute("aria-current");
      /* Steps that never started are not shown once the run ended early. */
      const skipped = this.status === "pending" && isRunInterrupted(this.runStatus);
      if (skipped !== this._skipped) this.toggleAttribute("hidden", skipped);
      this._skipped = skipped;
    }
  }

  private _onDescriptionSlot = (e: Event) => {
    this._hasDescription =
      (e.target as HTMLSlotElement).assignedNodes({ flatten: true }).length > 0;
  };

  override render() {
    const mark = resolveStepMark(this.status || undefined, this.runStatus);
    const statusText = stepStatusText(mark);
    const showDescription = this._hasDescription || !!this.description;
    return html`
      <div part="base">
        <span part="lane" class="lane">${this._mark.render(mark)}</span>
        <div part="body">
          <span part="title"
            >${
              statusText ? html`<span class="visually-hidden">${statusText}: </span>` : nothing
            }${this.heading}<slot></slot
          ></span>
          <span part="description" ?hidden=${!showDescription}
            ><slot name="description" @slotchange=${this._onDescriptionSlot}
              >${this.description}</slot
            ></span
          >
        </div>
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "vu-chat-thought-step": VuChatThoughtStep;
  }
}
