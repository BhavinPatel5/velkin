import { html, LitElement, type PropertyValues } from "lit";
import { customElement, property } from "lit/decorators.js";
import { resolveChatOptionValue } from "../internals/ai/chat-option-value.js";
import type { VuChatReactionChangeDetail, VuChatSize } from "../internals/ai/chat-types.js";
import { isUserSetProp } from "../internals/utils/component-presets.js";
import { ReactionRowMotion } from "./internals/reaction-row-motion.js";
import { chatReactionsStyles } from "./chat-reactions.style.js";
import { withComponentPresets } from "../internals/controllers/preset-controller.js";

export type { VuChatReactionChangeDetail, VuChatSize } from "./chat-reactions.types.js";
/**
 * @element vu-chat-reactions
 * @summary A chat reactions component with emoji reactions on messages.
 * @status stable
 * @since 0.1.0
 * @documentation https://velkinui.com/docs/components/chat-reactions
 * @slot - `<vu-chat-reaction>` elements, or your own buttons with `data-value`.
 * @property {VuChatSize} size - Reaction density.
 * @fires {CustomEvent<VuChatReactionChangeDetail>} vu-change - A reaction was chosen.
 * @csspart base - Reactions row.
 */
@customElement("vu-chat-reactions")
@withComponentPresets
export class VuChatReactions extends LitElement {
  static override styles = chatReactionsStyles;
  /** Reaction density. */
  @property({ type: String, reflect: true }) size: VuChatSize = "sm";
  /* Reactions that take their size from this row. */
  private _sized = new WeakSet<Element>();
  private readonly _motion = new ReactionRowMotion();

  override connectedCallback(): void {
    super.connectedCallback();
    if (this.hasUpdated) this._followRow();
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this._motion.disconnect();
  }

  protected override firstUpdated(): void {
    this._followRow();
  }

  private get _items(): HTMLElement[] {
    return this.renderRoot
      .querySelector("slot")!
      .assignedElements({ flatten: true }) as HTMLElement[];
  }

  private _followRow(): void {
    this._motion.connect(
      this.renderRoot.querySelector<HTMLElement>('[part="base"]')!,
      () => this._items,
    );
  }

  private _onSlotChange(): void {
    this._syncSize();
    void this._motion.play(this._items);
  }

  protected override updated(changed: PropertyValues<this>): void {
    if (changed.has("size")) this._syncSize();
  }

  /** A reaction with its own size keeps it, and a row without one leaves them all as they are. */
  private _syncSize() {
    for (const el of this._items) {
      if (el.localName !== "vu-chat-reaction") continue;
      const reaction = el as HTMLElement & { size: VuChatSize };
      if (!this._sized.has(reaction)) {
        if (this.size === "sm" || isUserSetProp(reaction, "size")) continue;
        this._sized.add(reaction);
      }
      reaction.size = this.size;
    }
  }

  private _onClick(e: Event) {
    /* `vu-chat-reaction` fires `vu-change` itself, and it bubbles through this row. */
    const own = (e.target as Element | null)?.closest?.("vu-chat-reaction");
    if (own && this.contains(own)) return;
    const value = resolveChatOptionValue(e, this);
    if (!value) return;
    this.dispatchEvent(
      new CustomEvent<VuChatReactionChangeDetail>("vu-change", {
        detail: { value },
        bubbles: true,
        composed: true,
      }),
    );
  }
  override render() {
    // eslint-disable-next-line lit-a11y/click-events-have-key-events -- delegated click from slotted interactive children, which provide native keyboard activation
    return html`<div part="base" @click=${this._onClick}>
      <slot @slotchange=${this._onSlotChange}></slot>
    </div>`;
  }
}
declare global {
  interface HTMLElementTagNameMap {
    "vu-chat-reactions": VuChatReactions;
  }
}
