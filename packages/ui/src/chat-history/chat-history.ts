import { html, LitElement, type PropertyValues } from "lit";
import { localized } from "@lit/localize";
import { customElement, property, state } from "lit/decorators.js";
import { VuIcon } from "../icon/icon.js";
import { VuButton } from "../button/button.js";
import { VuDropdown } from "../dropdown/dropdown.js";
import { VuDropdownItem } from "../dropdown-item/dropdown-item.js";
import { VuDivider } from "../divider/divider.js";
import { ICONS } from "../internals/icon.js";
import { msg, str } from "../internals/utils/localize.js";
import type {
  VuChatHistoryGroupBy,
  VuChatHistoryItem,
  VuChatHistoryItemDetail,
  VuChatHistorySort,
  VuChatHistoryViewDetail,
} from "./chat-history.types.js";
import { MovingMark } from "../internals/utils/moving-mark.js";
import { captureRows } from "../internals/utils/row-glide.js";
import { chatHistoryStyles } from "./chat-history.style.js";
import { withComponentPresets } from "../internals/controllers/preset-controller.js";

export type {
  VuChatHistoryGroupBy,
  VuChatHistoryItem,
  VuChatHistoryItemDetail,
  VuChatHistorySort,
  VuChatHistoryViewDetail,
} from "./chat-history.types.js";

/**
 * @element vu-chat-history
 * @summary A chat history list: search, group by date or folder, sort, pinned chats, and delete with confirmation.
 * @status stable
 * @since 0.1.0
 * @documentation https://velkinui.com/docs/components/chat-history
 * @dependency vu-icon
 * @dependency vu-button
 * @dependency vu-dropdown
 * @dependency vu-dropdown-item
 * @dependency vu-divider
 * @property {VuChatHistoryItem[]} items - Conversations.
 * @property {string} value - Open conversation (marked current). Default: `""`.
 * @property {VuChatHistoryGroupBy} groupBy - `date` (Today, Yesterday, Previous 7 days…) or `folder`. Default: `"date"`.
 * @property {VuChatHistorySort} sort - `recent` or `title`. Default: `"recent"`.
 * @property {string} query - Search text (filters titles). Default: `""`.
 * @property {number} now - Reference time for date groups (ms); defaults to the current time.
 * @fires {CustomEvent<VuChatHistoryItemDetail>} vu-select - Open a conversation.
 * @fires {CustomEvent<VuChatHistoryItemDetail>} vu-delete - Delete a conversation (after confirmation).
 * @fires {CustomEvent<VuChatHistoryViewDetail>} vu-view-change - Grouping or sorting changed.
 * @csspart base - The panel.
 * @csspart search - Search field.
 * @csspart group - One group heading.
 * @csspart item - One conversation row.
 */
@customElement("vu-chat-history")
@localized()
@withComponentPresets
export class VuChatHistory extends LitElement {
  static override styles = chatHistoryStyles;
  static dependencies = {
    "vu-icon": VuIcon,
    "vu-button": VuButton,
    "vu-dropdown": VuDropdown,
    "vu-dropdown-item": VuDropdownItem,
    "vu-divider": VuDivider,
  };

  /** Conversations. */
  @property({ attribute: false }) items: VuChatHistoryItem[] = [];
  /** Open conversation. */
  @property({ type: String }) value = "";
  /** Grouping. */
  @property({ type: String }) groupBy: VuChatHistoryGroupBy = "date";
  /** Sorting. */
  @property({ type: String }) sort: VuChatHistorySort = "recent";
  /** Search text. */
  @property({ type: String }) query = "";
  /** Reference time for date groups. */
  @property({ type: Number }) now = 0;

  @state() private _confirming: string | null = null;

  private readonly _mark = new MovingMark(this, {
    track: '[part="base"]',
    marked: '[part="item"].current',
    className: "mark",
  });
  private _playRows: (() => void) | null = null;

  /** Rows and group names by a key that stays when a chat moves to another group. */
  private _rowsByKey(): Map<string, HTMLElement> {
    const rows = this.renderRoot.querySelectorAll<HTMLElement>('li[data-id], [part="group"]');
    return new Map(
      [...rows].map((el) => [el.dataset["id"] ? `chat ${el.dataset["id"]}` : el.textContent!, el]),
    );
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
    /* Searching is typing, and other groups are another list: both show at once. */
    if (!this.hasUpdated || changed.has("query") || changed.has("groupBy")) return;
    if (changed.has("items") || changed.has("sort"))
      this._playRows = captureRows(() => this._rowsByKey(), this);
  }

  protected override updated(changed: PropertyValues<this>): void {
    if (changed.has("value")) this._mark.settle();
    this._playRows?.();
    this._playRows = null;
  }

  private _open(id: string, e: MouseEvent) {
    if (id !== this.value) this._mark.capture(e);
    this._emit<VuChatHistoryItemDetail>("vu-select", { id });
  }

  private _emit<T>(type: string, detail: T) {
    this.dispatchEvent(new CustomEvent<T>(type, { detail, bubbles: true, composed: true }));
  }

  private _dateGroup(t: number): string {
    /* Calendar days, not 24-hour blocks: a day lasts 23 or 25 hours when the clocks change. */
    const daysAgo = (days: number) => {
      const start = new Date(this.now || Date.now());
      start.setHours(0, 0, 0, 0);
      start.setDate(start.getDate() - days);
      return start.getTime();
    };
    if (t >= daysAgo(0)) return msg("Today", { desc: "Chat history group." });
    if (t >= daysAgo(1)) return msg("Yesterday", { desc: "Chat history group." });
    if (t >= daysAgo(7)) return msg("Previous 7 days", { desc: "Chat history group." });
    if (t >= daysAgo(30)) return msg("Previous 30 days", { desc: "Chat history group." });
    return msg("Older", { desc: "Chat history group." });
  }

  private _groups(): [string, VuChatHistoryItem[]][] {
    const q = this.query.trim().toLowerCase();
    const list = this.items
      .filter((i) => !q || i.title.toLowerCase().includes(q))
      .sort((a, b) =>
        this.sort === "title" ? a.title.localeCompare(b.title) : b.updatedAt - a.updatedAt,
      );
    const groups = new Map<string, VuChatHistoryItem[]>();
    const pinned = msg("Pinned", { desc: "Chat history group." });
    const noFolder = msg("No folder", { desc: "Chat history group for chats outside folders." });
    for (const item of list) {
      const key = item.pinned
        ? pinned
        : this.groupBy === "folder"
          ? item.folder || noFolder
          : this._dateGroup(item.updatedAt);
      groups.set(key, [...(groups.get(key) ?? []), item]);
    }
    const entries = [...groups];
    // Pinned first; folders alphabetical with "No folder" last; dates keep their natural order.
    return entries.sort(([a], [b]) => {
      if (a === pinned) return -1;
      if (b === pinned) return 1;
      if (this.groupBy !== "folder") return 0;
      if (a === noFolder) return 1;
      if (b === noFolder) return -1;
      return a.localeCompare(b);
    });
  }

  private _setView(groupBy: VuChatHistoryGroupBy, sort: VuChatHistorySort) {
    if (groupBy === this.groupBy && sort === this.sort) return;
    this.groupBy = groupBy;
    this.sort = sort;
    this._emit<VuChatHistoryViewDetail>("vu-view-change", { groupBy, sort });
  }

  private async _askDelete(id: string) {
    this._confirming = id;
    await this.updateComplete;
    this.renderRoot.querySelector<HTMLElement>(".confirm vu-button")?.focus();
  }

  private _focusRow(id: string | undefined, selector: ".open" | ".delete") {
    void this.updateComplete.then(() => {
      const row = [...this.renderRoot.querySelectorAll<HTMLElement>("li[data-id]")].find(
        (li) => li.dataset.id === id,
      );
      const target = row?.querySelector<HTMLElement>(selector);
      (target ?? this.renderRoot.querySelector<HTMLElement>('[part="search"]'))?.focus();
    });
  }

  private _cancelDelete(id: string) {
    this._confirming = null;
    this._focusRow(id, ".delete");
  }

  private _delete(id: string) {
    const ids = this._groups().flatMap(([, items]) => items.map((i) => i.id));
    const at = ids.indexOf(id);
    this._confirming = null;
    this._emit<VuChatHistoryItemDetail>("vu-delete", { id });
    this._focusRow(ids[at + 1] ?? ids[at - 1], ".open");
  }

  /** The action, shared with the calendar; without the id this is the Delete key ("Entf" in German). */
  private _deleteText() {
    return msg("Delete", { id: "vu-scheduler-delete", desc: "Removes a calendar event." });
  }

  private _row(item: VuChatHistoryItem) {
    if (this._confirming === item.id) {
      return html`<li
        part="item"
        class="confirm"
        role="group"
        aria-label=${msg("Confirm delete", { desc: "Delete confirmation group." })}
        @keydown=${(e: KeyboardEvent) => {
          if (e.key !== "Escape") return;
          /* Used here: an overlay around the list stays open. */
          e.preventDefault();
          this._cancelDelete(item.id);
        }}
      >
        <span class="question"
          >${msg(str`Delete “${item.title}”?`, { desc: "Delete a chat confirmation." })}</span
        >
        <vu-button size="sm" variant="ghost" @click=${() => this._cancelDelete(item.id)}
          >${msg("Cancel", { desc: "Cancel action on mobile date picker sheet." })}</vu-button
        >
        <vu-button size="sm" variant="soft" color="danger" @click=${() => this._delete(item.id)}
          >${this._deleteText()}</vu-button
        >
      </li>`;
    }
    const current = item.id === this.value;
    return html`<li part="item" class=${current ? "current" : ""} data-id=${item.id}>
      <button
        type="button"
        class="open"
        aria-current=${current ? "true" : "false"}
        @click=${(e: MouseEvent) => this._open(item.id, e)}
      >
        <span class="title">${item.title}</span>
      </button>
      <button
        type="button"
        class="delete"
        aria-label=${msg(str`Delete ${item.title}`, { desc: "Delete one chat." })}
        title=${this._deleteText()}
        @click=${() => this._askDelete(item.id)}
      >
        <vu-icon icon=${ICONS.trash} aria-hidden="true"></vu-icon>
      </button>
    </li>`;
  }

  override render() {
    const groups = this._groups();
    return html`
      <div part="base">
        <div class="toolbar">
          <div class="search-field">
            <vu-icon icon=${ICONS.search} aria-hidden="true"></vu-icon>
            <input
              part="search"
              type="search"
              aria-label=${msg("Search chats", { desc: "Chat history search field." })}
              placeholder=${msg("Search chats", { desc: "Chat history search field." })}
              .value=${this.query}
              @input=${(e: Event) => (this.query = (e.target as HTMLInputElement).value)}
            />
          </div>
          <vu-dropdown
            size="sm"
            width="13rem"
            align="end"
            @vu-select=${(e: CustomEvent<{ value: string }>) => {
              e.stopPropagation();
              const [kind, v] = e.detail.value.split(":");
              if (kind === "sort") this._setView(this.groupBy, v as VuChatHistorySort);
              else this._setView(v as VuChatHistoryGroupBy, this.sort);
            }}
          >
            <vu-button
              slot="trigger"
              size="sm"
              variant="ghost"
              iconOnly
              label=${msg("View Options", { desc: "Chat history sort and group menu." })}
            >
              <vu-icon icon=${ICONS.filter} aria-hidden="true"></vu-icon>
            </vu-button>
            <vu-dropdown-item
              kind="radio"
              value="sort:recent"
              label=${msg("Most Recent", { desc: "Chat history sort option." })}
              ?checked=${this.sort === "recent"}
            ></vu-dropdown-item>
            <vu-dropdown-item
              kind="radio"
              value="sort:title"
              label=${msg("Title", { desc: "Chat history sort option." })}
              ?checked=${this.sort === "title"}
            ></vu-dropdown-item>
            <vu-divider></vu-divider>
            <vu-dropdown-item
              kind="radio"
              value="group:date"
              label=${msg("Group by Date", { desc: "Chat history grouping option." })}
              ?checked=${this.groupBy === "date"}
            ></vu-dropdown-item>
            <vu-dropdown-item
              kind="radio"
              value="group:folder"
              label=${msg("Group by Folder", { desc: "Chat history grouping option." })}
              ?checked=${this.groupBy === "folder"}
            ></vu-dropdown-item>
          </vu-dropdown>
        </div>
        ${
          groups.length
            ? groups.map(
                ([name, items]) =>
                  html`<section class="group" aria-label=${name}>
                    <h3 part="group">${name}</h3>
                    <ul>
                      ${items.map((i) => this._row(i))}
                    </ul>
                  </section>`,
              )
            : html`<p class="empty">
                ${
                  this.query
                    ? msg("No chats match.", { desc: "Chat history search found nothing." })
                    : msg("No chats yet.", { desc: "Chat history is empty." })
                }
              </p>`
        }
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "vu-chat-history": VuChatHistory;
  }
}
