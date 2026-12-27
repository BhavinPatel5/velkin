import { html, LitElement } from "lit";
import { localized } from "@lit/localize";
import { customElement, property } from "lit/decorators.js";
import { VuButton } from "../button/button.js";
import { VuIcon } from "../icon/icon.js";
import { ICONS } from "../internals/icon.js";
import { msg } from "../internals/utils/localize.js";
import type { VuChatBranchChangeDetail, VuChatSize } from "../internals/ai/chat-types.js";
import { RollingText } from "../internals/controllers/rolling-text.js";
import { chatBranchStyles } from "./chat-branch.style.js";
import { withComponentPresets } from "../internals/controllers/preset-controller.js";

export type { VuChatBranchChangeDetail, VuChatSize } from "./chat-branch.types.js";
/**
 * @element vu-chat-branch
 * @summary A chat branch component for navigating regenerated reply versions.
 * @status stable
 * @since 0.1.0
 * @documentation https://velkinui.com/docs/components/chat-branch
 * @dependency vu-button
 * @dependency vu-icon
 * @property {number} index - Zero-based active version index.
 * @property {number} total - Total version count.
 * @property {VuChatSize} size - Control density.
 * @property {string} prevLabel - Previous version accessible name.
 * @property {string} nextLabel - Next version accessible name.
 * @fires {CustomEvent<VuChatBranchChangeDetail>} vu-branch-change - Active version changed.
 * @csspart base - Control row.
 * @csspart prev - Previous button.
 * @csspart meta - Index meta.
 * @csspart next - Next button.
 */
@customElement("vu-chat-branch")
@localized()
@withComponentPresets
export class VuChatBranch extends LitElement {
  static override styles = chatBranchStyles;
  static dependencies = { "vu-button": VuButton, "vu-icon": VuIcon };
  /** Zero-based active version index. */
  @property({ type: Number }) index = 0;
  /** Total version count. */
  @property({ type: Number }) total = 1;
  /** Control density. */
  @property({ type: String, reflect: true }) size: VuChatSize = "sm";
  /** Previous version accessible name. */
  @property({ type: String }) prevLabel = "";
  /** Next version accessible name. */
  @property({ type: String }) nextLabel = "";

  private readonly _roll = new RollingText(this);

  private _emit(next: number) {
    const total = Math.max(1, this.total | 0);
    const index = Math.min(Math.max(0, next), total - 1);
    this.index = index;
    this.dispatchEvent(
      new CustomEvent<VuChatBranchChangeDetail>("vu-branch-change", {
        detail: { index, total },
        bubbles: true,
        composed: true,
      }),
    );
  }

  override render() {
    const total = Math.max(1, this.total | 0);
    const index = Math.min(Math.max(0, this.index | 0), total - 1);
    const prev =
      this.prevLabel.trim() || msg("Previous Version", { desc: "Previous AI reply version." });
    const next = this.nextLabel.trim() || msg("Next Version", { desc: "Next AI reply version." });
    const position = `${index + 1} / ${total}`;
    const digits = this._roll.render(position, index);
    return html`
      <div part="base">
        <vu-button
          part="prev"
          size=${this.size}
          variant="ghost"
          label=${prev}
          ?disabled=${index <= 0}
          @click=${() => this._emit(index - 1)}
        >
          <vu-icon icon=${ICONS.chevronLeft}></vu-icon>
        </vu-button>
        <span part="meta"
          ><span ?data-rolling=${this._roll.active}>${digits}${position}</span></span
        >
        <vu-button
          part="next"
          size=${this.size}
          variant="ghost"
          label=${next}
          ?disabled=${index >= total - 1}
          @click=${() => this._emit(index + 1)}
        >
          <vu-icon icon=${ICONS.chevronRight}></vu-icon>
        </vu-button>
      </div>
    `;
  }
}
declare global {
  interface HTMLElementTagNameMap {
    "vu-chat-branch": VuChatBranch;
  }
}
