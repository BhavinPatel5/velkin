import { html, LitElement, nothing, type PropertyValues } from "lit";
import { localized } from "@lit/localize";
import { customElement, property, query } from "lit/decorators.js";
import { VuIcon } from "../icon/icon.js";
import { ICONS } from "../internals/icon.js";
import { msg, str } from "../internals/utils/localize.js";
import { MovingMark } from "../internals/utils/moving-mark.js";
import { captureTabs } from "./internals/document-tabs-motion.js";
import type { VuDocumentTab, VuDocumentTabsDetail } from "./document-tabs.types.js";
import { documentTabsStyles } from "./document-tabs.style.js";
import { withComponentPresets } from "../internals/controllers/preset-controller.js";

export type { VuDocumentTab, VuDocumentTabsDetail } from "./document-tabs.types.js";

/**
 * @element vu-document-tabs
 * @summary A document tabs component for the open files of an editor, with close and unsaved marks.
 * @status stable
 * @since 0.1.0
 * @documentation https://velkinui.com/docs/components/document-tabs
 * @dependency vu-icon
 * @slot end - Controls after the tabs (e.g. split or more actions).
 * @property {VuDocumentTab[]} tabs - Open documents.
 * @property {string} value - The active document.
 * @property {string} label - Accessible name of the tab list. Default: localized "Open files".
 * @fires {CustomEvent<VuDocumentTabsDetail>} vu-change - A tab was activated.
 * @fires {CustomEvent<VuDocumentTabsDetail>} vu-close - A tab asked to close (close button, Delete key or middle click).
 * @csspart base - Strip.
 * @csspart list - Scrolling tab list (`role="tablist"`).
 * @csspart tab - One tab (`role="tab"`).
 * @csspart close - Close control (pointer; the keyboard uses Delete).
 * @csspart end - End slot wrapper.
 */
@customElement("vu-document-tabs")
@localized()
@withComponentPresets
export class VuDocumentTabs extends LitElement {
  static override styles = documentTabsStyles;
  static dependencies = { "vu-icon": VuIcon };

  /** Open documents. */
  @property({ attribute: false }) tabs: VuDocumentTab[] = [];
  /** The active document. */
  @property({ type: String, reflect: true }) value = "";
  /** Accessible name of the tab list. */
  @property({ type: String }) label = "";

  @query('[part="list"]') private _list?: HTMLElement;

  private readonly _mark = new MovingMark(this, {
    track: '[part="list"]',
    marked: ".selected",
    className: "mark",
  });
  /** Slides the tabs after a closed one into its place; set while a render removes tabs. */
  private _closeGap: (() => void) | null = null;
  /** Closed with the Delete key: its gap closes at once. */
  private _deleted: string | null = null;

  protected override willUpdate(changed: PropertyValues<this>): void {
    if (!changed.has("tabs") || !this.hasUpdated) return;
    const now = new Set(this.tabs.map((tab) => tab.value));
    const gone = (changed.get("tabs") ?? []).filter((tab) => !now.has(tab.value));
    const byKey = gone.some((tab) => tab.value === this._deleted);
    this._deleted = null;
    if (gone.length && !byKey && this._list) this._closeGap = captureTabs(this._list);
  }

  protected override updated(changed: PropertyValues<this>): void {
    if (changed.has("value") || changed.has("tabs")) {
      this._tabEl(this.value)?.scrollIntoView?.({ block: "nearest", inline: "nearest" });
      this._mark.settle();
      this._closeGap?.();
      this._closeGap = null;
    }
  }

  private _tabEl(value: string): HTMLElement | null {
    return (
      [...(this.shadowRoot?.querySelectorAll<HTMLElement>('[role="tab"]') ?? [])].find(
        (t) => t.dataset.value === value,
      ) ?? null
    );
  }

  private _emit(type: "vu-change" | "vu-close", value: string) {
    this.dispatchEvent(
      new CustomEvent<VuDocumentTabsDetail>(type, {
        detail: { value },
        bubbles: true,
        composed: true,
      }),
    );
  }

  private _activate(value: string, focus = false, press?: MouseEvent) {
    if (value !== this.value) {
      if (press) this._mark.capture(press);
      this.value = value;
      this._emit("vu-change", value);
    }
    if (focus) void this.updateComplete.then(() => this._tabEl(value)?.focus());
  }

  private _close(tab: VuDocumentTab, byKey = false) {
    if (tab.closable === false) return;
    this._deleted = byKey ? tab.value : null;
    this._emit("vu-close", tab.value);
  }

  private _onKeydown = (e: KeyboardEvent, index: number) => {
    const n = this.tabs.length;
    if (!n) return;
    const rtl = getComputedStyle(this).direction === "rtl";
    const next = rtl ? "ArrowLeft" : "ArrowRight";
    const prev = rtl ? "ArrowRight" : "ArrowLeft";
    let to = -1;
    if (e.key === next) to = (index + 1) % n;
    else if (e.key === prev) to = (index - 1 + n) % n;
    else if (e.key === "Home") to = 0;
    else if (e.key === "End") to = n - 1;
    else if (e.key === "Delete") {
      e.preventDefault();
      this._close(this.tabs[index]!, true);
      return;
    }
    if (to < 0) return;
    e.preventDefault();
    this._activate(this.tabs[to]!.value, true);
  };

  /** Vertical wheel scrolls the strip sideways. */
  private _onWheel = (e: WheelEvent) => {
    const list = this._list;
    if (!list || Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
    if (list.scrollWidth <= list.clientWidth) return;
    list.scrollLeft += e.deltaY;
    e.preventDefault();
  };

  /**
   * Pointer affordance for closing. Keyboard and screen-reader users close with Delete (announced
   * through aria-keyshortcuts on the tab), so the control stays out of the tab order and the tree:
   * a tab list may only contain tabs.
   */
  private _closeControl(tab: VuDocumentTab, name: string) {
    /* Delete on the tab is the keyboard path. */
    return html`<span
      part="close"
      class="close"
      aria-hidden="true"
      title=${name}
      @click=${(e: Event) => {
        e.stopPropagation();
        this._close(tab);
      }}
    >
      <span class="dot"></span>
      <vu-icon class="x" icon=${ICONS.close}></vu-icon>
    </span>`;
  }

  override render() {
    const name = this.label || msg("Open files", { desc: "Document tabs list name." });
    const active = this.tabs.some((t) => t.value === this.value) ? this.value : this.tabs[0]?.value;
    return html`
      <div part="base">
        <div part="list" role="tablist" aria-label=${name} @wheel=${this._onWheel}>
          ${this.tabs.map((tab, i) => {
            const selected = tab.value === active;
            const closable = tab.closable !== false;
            const closeName = msg(str`Close ${tab.label}`, { desc: "Close a document tab." });
            return html`<div
              class="tab-wrap ${selected ? "selected" : ""} ${tab.dirty ? "dirty" : ""}"
            >
              <div
                part="tab"
                role="tab"
                class="tab"
                data-value=${tab.value}
                tabindex=${selected ? "0" : "-1"}
                aria-selected=${selected ? "true" : "false"}
                aria-keyshortcuts=${closable ? "Delete" : nothing}
                title=${tab.detail ? `${tab.detail}/${tab.label}` : tab.label}
                @click=${(e: MouseEvent) => this._activate(tab.value, false, e)}
                @auxclick=${(e: MouseEvent) => {
                  if (e.button === 1) {
                    e.preventDefault();
                    this._close(tab);
                  }
                }}
                @keydown=${(e: KeyboardEvent) => this._onKeydown(e, i)}
              >
                <vu-icon
                  class="icon"
                  icon=${tab.icon ?? ICONS.document}
                  aria-hidden="true"
                ></vu-icon>
                <span class="label">${tab.label}</span>
                ${
                  tab.dirty
                    ? html`<span class="visually-hidden"
                        >,
                        ${msg("unsaved changes", { desc: "Document tab has unsaved changes." })}</span
                      >`
                    : nothing
                }
              </div>
              ${
                closable
                  ? this._closeControl(tab, closeName)
                  : tab.dirty
                    ? html`<span class="close static" aria-hidden="true"
                        ><span class="dot"></span
                      ></span>`
                    : nothing
              }
            </div>`;
          })}
        </div>
        <div part="end"><slot name="end"></slot></div>
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "vu-document-tabs": VuDocumentTabs;
  }
}
