import { html, LitElement, nothing, type PropertyValues } from "lit";
import { localized } from "@lit/localize";
import { customElement, property, state } from "lit/decorators.js";
import { VuTextShimmer } from "../text-shimmer/text-shimmer.js";
import { resolveStepMark, stepStatusText } from "../internals/ai/step-mark.js";
import { WorkMark } from "../internals/ai/work-mark.js";
import type {
  VuAgentProgressSize,
  VuAgentTaskChangeDetail,
  VuAgentTaskStatus,
} from "./agent-progress-task.types.js";
import { agentProgressTaskStyles } from "./agent-progress-task.style.js";
import { withComponentPresets } from "../internals/controllers/preset-controller.js";

export type {
  VuAgentProgressSize,
  VuAgentTaskChangeDetail,
  VuAgentTaskStatus,
} from "./agent-progress-task.types.js";

/**
 * @element vu-agent-progress-task
 * @summary An agent progress task component for one task in an agent's plan.
 * @status stable
 * @since 0.1.0
 * @documentation https://velkinui.com/docs/components/agent-progress-task
 * @dependency vu-text-shimmer
 * @slot - Task title (or rich content after `heading`).
 * @slot description - Secondary text under the title.
 * @slot actions - Buttons shown while the task needs the user (`requires-action`).
 * @slot detail - Extra content under the task (output, a diff, a preview).
 * @property {VuAgentTaskStatus} status - Task state. Default: `"pending"`.
 * @property {string} heading - Task title.
 * @property {string} activeLabel - Title shown (shimmering) while the task is active, e.g. "Running the tests".
 * @property {string} description - Secondary text when the `description` slot is empty.
 * @property {string} elapsed - Time shown at the end of the row, e.g. "12s".
 * @property {VuAgentProgressSize} size - Density; set by the parent plan. Default: `"md"`.
 * @fires {CustomEvent<VuAgentTaskChangeDetail>} vu-agent-task-change - The status changed (the parent plan updates its count and announces it).
 * @csspart base - Row (lane + body).
 * @csspart lane - Indicator lane.
 * @csspart body - Text column.
 * @csspart row - Title + meta row.
 * @csspart title - Task title.
 * @csspart meta - Elapsed time.
 * @csspart description - Secondary text.
 * @csspart actions - Requires-action buttons.
 * @csspart detail - Extra content.
 */
@customElement("vu-agent-progress-task")
@localized()
@withComponentPresets
export class VuAgentProgressTask extends LitElement {
  static override styles = agentProgressTaskStyles;
  static dependencies = { "vu-text-shimmer": VuTextShimmer };

  /** Task state. */
  @property({ type: String, reflect: true }) status: VuAgentTaskStatus = "pending";
  /** Task title. */
  @property({ type: String }) heading = "";
  /** Title shown (shimmering) while the task is active. */
  @property({ type: String }) activeLabel = "";
  /** Secondary text when the `description` slot is empty. */
  @property({ type: String }) description = "";
  /** Time shown at the end of the row. */
  @property({ type: String }) elapsed = "";
  /** Density; set by the parent plan. */
  @property({ type: String, reflect: true }) size: VuAgentProgressSize = "md";

  /** Run state of the parent plan (an active task reads as interrupted once the run ended early). */
  @state() runStatus = "running";
  /** Set by the parent plan on the earliest active / waiting task. */
  @state() current = false;

  private readonly _mark = new WorkMark(this);
  @state() private _hasDescription = false;
  @state() private _hasActions = false;
  @state() private _hasDetail = false;

  override connectedCallback(): void {
    super.connectedCallback();
    if (!this.hasAttribute("role")) this.setAttribute("role", "listitem");
  }

  protected override updated(changed: PropertyValues<this>): void {
    if (changed.has("current") || changed.has("runStatus")) {
      const interrupted = this.runStatus === "stopped" || this.runStatus === "error";
      if (this.current && !interrupted) this.setAttribute("aria-current", "step");
      else this.removeAttribute("aria-current");
    }
    const prev = changed.get("status") as VuAgentTaskStatus | undefined;
    if (prev !== undefined && prev !== this.status) {
      this.dispatchEvent(
        new CustomEvent<VuAgentTaskChangeDetail>("vu-agent-task-change", {
          detail: { heading: this.heading || this._slottedTitle(), status: this.status },
          bubbles: true,
          composed: true,
        }),
      );
    }
  }

  /** Text of the default slot only: the other slots hold buttons and output. */
  private _slottedTitle(): string {
    const slot = this.renderRoot.querySelector<HTMLSlotElement>("slot:not([name])");
    const nodes = slot?.assignedNodes({ flatten: true }) ?? [];
    return nodes
      .map((n) => n.textContent)
      .join("")
      .trim();
  }

  private _slotFlag(key: "_hasDescription" | "_hasActions" | "_hasDetail") {
    return (e: Event) => {
      this[key] = (e.target as HTMLSlotElement)
        .assignedNodes({ flatten: true })
        .some((n) => n.nodeType === Node.ELEMENT_NODE || !!n.textContent?.trim());
    };
  }

  override render() {
    const run =
      this.runStatus === "stopped" || this.runStatus === "error" ? this.runStatus : "streaming";
    const mark = resolveStepMark(this.status, run);
    const shimmer = mark === "active" && !!this.activeLabel;
    const title = shimmer ? this.activeLabel : this.heading;
    return html`
      <div part="base">
        <span part="lane" class="lane">${this._mark.render(mark)}</span>
        <div part="body">
          <div part="row">
            <span part="title"
              ><span class="visually-hidden">${stepStatusText(mark)}: </span>${
                shimmer ? html`<vu-text-shimmer>${title}</vu-text-shimmer>` : title
              }<slot></slot
            ></span>
            ${this.elapsed ? html`<span part="meta">${this.elapsed}</span>` : nothing}
          </div>
          <span part="description" ?hidden=${!this._hasDescription && !this.description}
            ><slot name="description" @slotchange=${this._slotFlag("_hasDescription")}
              >${this.description}</slot
            ></span
          >
          <div part="actions" ?hidden=${this.status !== "requires-action" || !this._hasActions}>
            <slot name="actions" @slotchange=${this._slotFlag("_hasActions")}></slot>
          </div>
          <div part="detail" ?hidden=${!this._hasDetail}>
            <slot name="detail" @slotchange=${this._slotFlag("_hasDetail")}></slot>
          </div>
        </div>
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "vu-agent-progress-task": VuAgentProgressTask;
  }
}
