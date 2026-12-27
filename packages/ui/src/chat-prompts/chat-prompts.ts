import { html, LitElement } from "lit";
import { customElement, property } from "lit/decorators.js";
import { OptionWave } from "../internals/ai/option-wave.js";
import { resolveChatOptionValue } from "../internals/ai/chat-option-value.js";
import type { VuChatSize, VuChatSuggestionSelectDetail } from "../internals/ai/chat-types.js";
import { chatPromptsStyles } from "./chat-prompts.style.js";
import { withComponentPresets } from "../internals/controllers/preset-controller.js";

export type { VuChatSize, VuChatSuggestionSelectDetail } from "./chat-prompts.types.js";

/**
 * @element vu-chat-prompts
 * @summary A chat prompts component with starter suggestion chips.
 * @status stable
 * @since 0.1.0
 * @documentation https://velkinui.com/docs/components/chat-prompts
 * @slot - Prompt buttons or chips; use data-value for the payload.
 * @property {VuChatSize} size - Prompt density.
 * @fires {CustomEvent<VuChatSuggestionSelectDetail>} vu-suggestion-select - A prompt was chosen.
 * @csspart base - Outer grid.
 */
@customElement("vu-chat-prompts")
@withComponentPresets
export class VuChatPrompts extends LitElement {
  static override styles = chatPromptsStyles;
  /** Prompt density. */
  @property({ type: String, reflect: true }) size: VuChatSize = "md";
  private readonly _wave = new OptionWave(this);
  private _onOptions = (e: Event) => this._wave.changed(e.currentTarget as HTMLSlotElement);

  private _onClick(e: Event) {
    const value = resolveChatOptionValue(e, this);
    if (!value) return;
    this.dispatchEvent(
      new CustomEvent<VuChatSuggestionSelectDetail>("vu-suggestion-select", {
        detail: { value },
        bubbles: true,
        composed: true,
      }),
    );
  }

  override render() {
    // eslint-disable-next-line lit-a11y/click-events-have-key-events -- delegated click from slotted interactive children, which provide native keyboard activation
    return html`<div part="base" @click=${this._onClick}>
      <slot @slotchange=${this._onOptions}></slot>
    </div>`;
  }
}
declare global {
  interface HTMLElementTagNameMap {
    "vu-chat-prompts": VuChatPrompts;
  }
}
