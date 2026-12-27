import { html, LitElement, nothing, type PropertyValues } from "lit";
import { localized } from "@lit/localize";
import { customElement, property, state } from "lit/decorators.js";
import { VuIcon } from "../icon/icon.js";
import { VuTextShimmer } from "../text-shimmer/text-shimmer.js";
import { VuAgentProgressTask } from "../agent-progress-task/agent-progress-task.js";
import { ICONS } from "../internals/icon.js";
import { msg, str } from "../internals/utils/localize.js";
import { defaultTruePresenceConverter } from "../internals/utils/boolean-attribute.js";
import { stepStatusText, type VuStepMark } from "../internals/ai/step-mark.js";
import { WorkMark } from "../internals/ai/work-mark.js";
import { RollingText } from "../internals/controllers/rolling-text.js";
import type { VuChatOpenChangeDetail } from "../internals/ai/chat-types.js";
import type {
  VuAgentProgressSize,
  VuAgentProgressStatus,
  VuAgentProgressVariant,
} from "./agent-progress.types.js";
import type { VuAgentTaskChangeDetail } from "../agent-progress-task/agent-progress-task.types.js";
import { agentProgressStyles } from "./agent-progress.style.js";
import { withComponentPresets } from "../internals/controllers/preset-controller.js";
import { ignoreNestedOpenEvents } from "../internals/utils/nested-open-events.js";

export type {
  VuAgentProgressSize,
  VuAgentProgressStatus,
  VuAgentProgressVariant,
  VuAgentTaskStatus,
  VuChatOpenChangeDetail,
} from "./agent-progress.types.js";

const RUN_MARK: Record<VuAgentProgressStatus, VuStepMark> = {
  planning: "active",
  running: "active",
  "awaiting-input": "requires-action",
  complete: "complete",
  stopped: "interrupted",
  error: "error",
};

/**
 * @element vu-agent-progress
 * @summary An agent progress component showing an agent's plan and each task's state.
 * @status stable
 * @since 0.1.0
 * @documentation https://velkinui.com/docs/components/agent-progress
 * @dependency vu-icon
 * @dependency vu-text-shimmer
 * @dependency vu-agent-progress-task
 * @slot - `vu-agent-progress-task` elements, in order.
 * @slot header-action - Control beside the header (e.g. Stop); never toggles the plan.
 * @slot footer - Run result under the tasks.
 * @property {VuAgentProgressStatus} status - Run state. Default: `"running"`.
 * @property {string} heading - Plan title. Default: localized "Plan".
 * @property {string} summary - Summary override (replaces the status wording and task count).
 * @property {boolean} open - Expanded state. Default: `true`.
 * @property {boolean} collapseOnComplete - Collapses when the run completes, unless focus is inside or the user toggled it. Default: `true`.
 * @property {VuAgentProgressVariant} variant - `card` surface or `plain` (inline in a message). Default: `"card"`.
 * @property {VuAgentProgressSize} size - Density. Default: `"md"`.
 * @property {number} headingLevel - Heading level wrapping the header button. Default: `3`.
 * @fires {CustomEvent<VuChatOpenChangeDetail>} vu-open-change - Expanded state changed.
 * @csspart base - Outer surface.
 * @csspart heading - Heading row (header button + header action).
 * @csspart header - Disclosure button.
 * @csspart lane - Run status mark.
 * @csspart title - Plan title.
 * @csspart summary - Status wording / task count.
 * @csspart chevron - Disclosure chevron.
 * @csspart header-action - Header action slot wrapper.
 * @csspart content - Collapsible content.
 * @csspart list - Ordered task list.
 * @csspart footer - Footer slot wrapper.
 * @csspart live - Polite announcement region.
 */
@customElement("vu-agent-progress")
@localized()
@withComponentPresets
export class VuAgentProgress extends LitElement {
  static override styles = agentProgressStyles;
  static dependencies = {
    "vu-icon": VuIcon,
    "vu-text-shimmer": VuTextShimmer,
    "vu-agent-progress-task": VuAgentProgressTask,
  };

  /** Run state. */
  @property({ type: String, reflect: true }) status: VuAgentProgressStatus = "running";
  /** Plan title. */
  @property({ type: String }) heading = "";
  /** Summary override. */
  @property({ type: String }) summary = "";
  /** Expanded state. */
  @property({ type: Boolean, reflect: true, converter: defaultTruePresenceConverter }) open = true;
  /** Collapses when the run completes, unless focus is inside or the user toggled it. */
  @property({ type: Boolean, converter: defaultTruePresenceConverter }) collapseOnComplete = true;
  /** `card` surface or `plain`. */
  @property({ type: String, reflect: true }) variant: VuAgentProgressVariant = "card";
  /** Density. */
  @property({ type: String, reflect: true }) size: VuAgentProgressSize = "md";
  /** Heading level wrapping the header button. */
  @property({ type: Number }) headingLevel = 3;

  private readonly _mark = new WorkMark(this);
  private readonly _roll = new RollingText(this);
  @state() private _hasAction = false;
  @state() private _hasFooter = false;
  @state() private _announcement = "";
  private _userToggled = false;

  private get _tasks(): VuAgentProgressTask[] {
    /* Server rendering has no light DOM to query yet. */
    if (typeof this.querySelectorAll !== "function") return [];
    return [...this.querySelectorAll(":scope > vu-agent-progress-task")] as VuAgentProgressTask[];
  }

  /** Pushes run state, size, the current task and the last-task flag to the tasks. */
  private _syncTasks = () => {
    const tasks = this._tasks;
    const current = tasks.find((t) => t.status === "active" || t.status === "requires-action");
    tasks.forEach((t, i) => {
      t.runStatus = this.status;
      t.size = this.size;
      t.current = t === current;
      t.toggleAttribute("last", i === tasks.length - 1);
    });
  };

  /** Finished (complete or skipped) and total task counts, read from the slotted tasks. */
  private _counts() {
    const tasks = this._tasks;
    const done = tasks.filter((t) => t.status === "complete" || t.status === "skipped").length;
    return { done, total: tasks.length };
  }

  private _onTasksChanged = () => {
    this._syncTasks();
    this.requestUpdate();
  };

  private _onTaskChange = (e: Event) => {
    const { heading, status } = (e as CustomEvent<VuAgentTaskChangeDetail>).detail;
    const word = stepStatusText(status === "active" ? "active" : status);
    this._announcement = heading ? `${heading}: ${word}` : word;
    this._syncTasks();
    this.requestUpdate();
  };

  constructor() {
    super();
    ignoreNestedOpenEvents(this);
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.addEventListener("vu-agent-task-change", this._onTaskChange);
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.removeEventListener("vu-agent-task-change", this._onTaskChange);
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
    const prev = changed.get("status") as VuAgentProgressStatus | undefined;
    if (prev === undefined || prev === this.status) return;
    if (this.status === "running" || this.status === "planning") this._userToggled = false;
    if (
      this.status === "complete" &&
      this.collapseOnComplete &&
      !this._userToggled &&
      !this.matches(":focus-within")
    ) {
      this._setOpen(false);
    }
  }

  protected override updated(changed: PropertyValues<this>): void {
    if (changed.has("status") || changed.has("size")) this._syncTasks();
  }

  private _setOpen(open: boolean) {
    if (open === this.open) return;
    this.open = open;
    this.dispatchEvent(
      new CustomEvent<VuChatOpenChangeDetail>("vu-open-change", {
        detail: { open },
        bubbles: true,
        composed: true,
      }),
    );
  }

  private _summary(): string {
    if (this.summary.trim()) return this.summary.trim();
    const { done, total } = this._counts();
    switch (this.status) {
      case "planning":
        return msg("Planning", { desc: "Agent plan status: drafting the plan." });
      case "awaiting-input":
        return msg("Needs input", { desc: "Agent plan status: waiting for the user." });
      case "complete":
        return msg("Done", { desc: "Agent plan status: done." });
      case "stopped":
        return msg("Stopped", { desc: "Agent plan status: stopped." });
      case "error":
        return msg("Needs retry", { desc: "Agent plan status: failed." });
      default:
        return total
          ? msg(str`${done} of ${total}`, {
              desc: "Carousel slide position announced on each slide.",
            })
          : msg("Running", { desc: "Tool call label: running now." });
    }
  }

  private _slotFlag(key: "_hasAction" | "_hasFooter") {
    return (e: Event) => {
      this[key] = (e.target as HTMLSlotElement).assignedElements({ flatten: true }).length > 0;
    };
  }

  override render() {
    const title = this.heading.trim() || msg("Plan", { desc: "Agent plan heading." });
    const level = Math.min(Math.max(Math.round(this.headingLevel) || 3, 1), 6);
    const live = this.status === "planning";
    const summary = this._summary();
    const digits = this._roll.render(summary);
    return html`
      <div part="base">
        <div part="heading">
          <div class="heading-wrap" role="heading" aria-level=${level}>
            <button
              type="button"
              part="header"
              aria-expanded=${this.open ? "true" : "false"}
              aria-controls="content"
              @click=${() => {
                this._userToggled = true;
                this._setOpen(!this.open);
              }}
            >
              <span part="lane" class="run-mark">${this._mark.render(RUN_MARK[this.status])}</span>
              <span part="title">${title}</span>
              <span part="summary" ?data-rolling=${this._roll.active}
                >${digits}${live ? html`<vu-text-shimmer>${summary}</vu-text-shimmer>` : summary}</span
              >
              <vu-icon part="chevron" icon=${ICONS.chevronRight} aria-hidden="true"></vu-icon>
            </button>
          </div>
          <div part="header-action" ?hidden=${!this._hasAction}>
            <slot name="header-action" @slotchange=${this._slotFlag("_hasAction")}></slot>
          </div>
        </div>
        <div id="content" part="content" ?hidden=${!this.open}>
          <div part="list" role="list">
            <slot @slotchange=${this._onTasksChanged}></slot>
          </div>
          <div part="footer" ?hidden=${!this._hasFooter}>
            <slot name="footer" @slotchange=${this._slotFlag("_hasFooter")}></slot>
          </div>
        </div>
        <div part="live" class="visually-hidden" role="status" aria-live="polite">
          ${this._announcement || nothing}
        </div>
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "vu-agent-progress": VuAgentProgress;
  }
}
