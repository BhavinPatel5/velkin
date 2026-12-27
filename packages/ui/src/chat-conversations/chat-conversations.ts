import { html, LitElement, nothing } from "lit";
import { localized } from "@lit/localize";
import { customElement, property, state } from "lit/decorators.js";
import { msg } from "../internals/utils/localize.js";
import type { VuChatSize } from "../internals/ai/chat-types.js";
import { ConversationRows } from "./internals/conversation-rows.js";
import { chatConversationsStyles } from "./chat-conversations.style.js";
import { withComponentPresets } from "../internals/controllers/preset-controller.js";
import { SlotPresenceController } from "../internals/controllers/slot-presence.js";

export type { VuChatSize } from "./chat-conversations.types.js";

/** Elements without a meaning of their own; links, buttons and headings must keep theirs. */
const PLAIN_ROW = /^(div|span|p|li|article)$/;

/** Marks a slotted row as a list item where that is safe; false when it is something else. */
function markRow(row: Element): boolean {
  const isRow = PLAIN_ROW.test(row.localName) || row.localName === "vu-listitem";
  if (isRow && !row.hasAttribute("role")) row.setAttribute("role", "listitem");
  return row.getAttribute("role") === "listitem";
}

/**
 * @element vu-chat-conversations
 * @summary A chat conversations component for multi-thread channel lists.
 * @status stable
 * @since 0.1.0
 * @documentation https://velkinui.com/docs/components/chat-conversations
 * @slot header - List header chrome.
 * @slot - Conversation rows (compose vu-listitem or custom rows). Plain elements and vu-listitem get `role="listitem"`.
 * @property {VuChatSize} size - Row density.
 * @property {string} ariaLabel - Accessible list name.
 * @csspart base - Outer shell.
 * @csspart header - Header region.
 * @csspart list - List region.
 */
@customElement("vu-chat-conversations")
@localized()
@withComponentPresets
export class VuChatConversations extends LitElement {
  /* Marks filled slots on the host so empty regions hide in every engine. */
  private readonly slotPresence = new SlotPresenceController(this);
  static override styles = chatConversationsStyles;
  /** Row density. */
  @property({ type: String, reflect: true }) size: VuChatSize = "md";
  /** Accessible list name. */
  @property({ type: String }) override ariaLabel = "";

  /** Host `aria-label` names the inner list (the `ariaLabel` prop maps to `arialabel`). */
  static override get observedAttributes(): string[] {
    return [...super.observedAttributes, "aria-label"];
  }

  override attributeChangedCallback(name: string, old: string | null, value: string | null): void {
    super.attributeChangedCallback(name, old, value);
    if (name === "aria-label" && old !== value) this.requestUpdate();
  }

  /** Every row is a list item, so the region can be announced as a list. */
  @state() private _isList = true;

  private _onRowsChange = (e: Event): void => {
    const rows = (e.target as HTMLSlotElement).assignedElements({ flatten: true });
    this._isList = rows.map(markRow).every(Boolean);
    this._rows.changed(rows.filter((row) => row instanceof HTMLElement));
  };

  private readonly _rows = new ConversationRows(this);
  private readonly _onPick = (e: MouseEvent): void => this._rows.picked(e);

  override connectedCallback(): void {
    super.connectedCallback();
    this._rows.connect();
    /* Capture: the click handler of the app may mark the row right away. */
    this.addEventListener("click", this._onPick, true);
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this._rows.disconnect();
    this.removeEventListener("click", this._onPick, true);
  }

  override render() {
    const label =
      this.ariaLabel.trim() ||
      this.getAttribute("aria-label")?.trim() ||
      msg("Conversations", { desc: "Accessible name for the conversation list." });
    return html`
      <nav part="base" aria-label=${label}>
        <div part="header">
          <slot name="header"></slot>
        </div>
        <div part="list" role=${this._isList ? "list" : nothing}>
          <slot @slotchange=${this._onRowsChange}></slot>
        </div>
      </nav>
    `;
  }
}
declare global {
  interface HTMLElementTagNameMap {
    "vu-chat-conversations": VuChatConversations;
  }
}
