import { html, LitElement, type PropertyValues } from "lit";
import { customElement, property } from "lit/decorators.js";
import type { VuChatSize } from "../internals/ai/chat-types.js";
import type { VuRunStatus } from "../internals/ai/step-mark.js";
import { chatThoughtChainStyles } from "./chat-thought-chain.style.js";
import { withComponentPresets } from "../internals/controllers/preset-controller.js";
import "../chat-thought-step/chat-thought-step.js";

export type { VuChatSize, VuRunStatus } from "./chat-thought-chain.types.js";

/** Run states a chain accepts. */
const RUN_STATUSES: readonly VuRunStatus[] = ["streaming", "complete", "stopped", "error"];

/**
 * @element vu-chat-thought-chain
 * @summary A chat thought chain component for agent step lists.
 * @status experimental
 * @since 0.1.0
 * @documentation https://velkinui.com/docs/components/chat-thought-chain
 * @dependency vu-chat-thought-step
 * @slot - `vu-chat-thought-step` elements, in order.
 * @property {VuRunStatus | ""} status - Run state; empty follows the enclosing `vu-chat-reasoning`, else `complete`. An active step reads as interrupted when the run is `stopped` or `error`. Default: `""`.
 * @property {VuChatSize} size - Density, applied to every step. Default: `"md"`.
 * @csspart base - Ordered list wrapper.
 */
@customElement("vu-chat-thought-chain")
@withComponentPresets
export class VuChatThoughtChain extends LitElement {
  static override styles = chatThoughtChainStyles;

  /** Run state; empty follows the enclosing `vu-chat-reasoning`, else `complete`. */
  @property({ type: String, reflect: true }) status: VuRunStatus | "" = "";
  /** Density, applied to every step. */
  @property({ type: String, reflect: true }) size: VuChatSize = "md";

  /** The run state steps should read. */
  get runStatus(): VuRunStatus {
    if (RUN_STATUSES.includes(this.status as VuRunStatus)) return this.status as VuRunStatus;
    const parent = this.closest("vu-chat-reasoning") as { status?: string } | null;
    return RUN_STATUSES.includes(parent?.status as VuRunStatus)
      ? (parent!.status as VuRunStatus)
      : "complete";
  }

  /** Pushes run state and size to the slotted steps (also called by a parent reasoning panel). */
  syncSteps(): void {
    const run = this.runStatus;
    const ended = run === "stopped" || run === "error";
    const steps = [...this.querySelectorAll(":scope > vu-chat-thought-step")] as (HTMLElement & {
      runStatus?: VuRunStatus;
      size?: VuChatSize;
      status?: string;
    })[];
    /* The last visible step draws no connector (pending steps hide once the run ended early). */
    const visible = steps.filter((s) => !(ended && s.status === "pending"));
    for (const s of steps) {
      s.runStatus = run;
      s.size = this.size;
      s.toggleAttribute("last", s === visible[visible.length - 1]);
    }
  }

  protected override updated(_changed: PropertyValues<this>): void {
    this.syncSteps();
  }

  override render() {
    // eslint-disable-next-line lit-a11y/list -- slotted vu-chat-thought-step hosts are role="listitem"
    return html`<ol part="base">
      <slot @slotchange=${() => this.syncSteps()}></slot>
    </ol>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "vu-chat-thought-chain": VuChatThoughtChain;
  }
}
