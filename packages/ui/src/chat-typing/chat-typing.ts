import { html, LitElement } from "lit";
import { localized } from "@lit/localize";
import { customElement, property } from "lit/decorators.js";
import { msg } from "../internals/utils/localize.js";
import type { VuChatSize } from "../internals/ai/chat-types.js";
import { chatTypingStyles } from "./chat-typing.style.js";
import { withComponentPresets } from "../internals/controllers/preset-controller.js";

export type { VuChatSize } from "./chat-typing.types.js";
/**
 * @element vu-chat-typing
 * @summary A chat typing component with animated typing indicator dots.
 * @status experimental
 * @since 0.1.0
 * @documentation https://velkinui.com/docs/components/chat-typing
 * @property {string} label - Accessible status label override.
 * @property {VuChatSize} size - Dot density.
 * @csspart base - Outer status.
 * @csspart dots - Dot cluster.
 */
@customElement("vu-chat-typing")
@localized()
@withComponentPresets
export class VuChatTyping extends LitElement {
  static override styles = chatTypingStyles;
  /** Accessible status label override. */
  @property({ type: String }) label = "";
  /** Dot density. */
  @property({ type: String, reflect: true }) size: VuChatSize = "md";
  override render() {
    const label =
      this.label.trim() || msg("Someone is typing", { desc: "Chat typing indicator status." });
    return html`
      <div part="base" role="status" aria-live="polite" aria-label=${label}>
        <span part="dots" aria-hidden="true"><i></i><i></i><i></i></span>
      </div>
    `;
  }
}
declare global {
  interface HTMLElementTagNameMap {
    "vu-chat-typing": VuChatTyping;
  }
}
