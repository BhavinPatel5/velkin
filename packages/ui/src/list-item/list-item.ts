import { localized } from "@lit/localize";
import { html, LitElement, type PropertyValues } from "lit";
import { customElement, property, query } from "lit/decorators.js";
import { VuAvatar } from "../avatar/avatar.js";
import { VuIcon } from "../icon/icon.js";
import type { VuAvatarSize } from "../avatar/avatar.types.js";
import type { VuListSelectionMode } from "../list/list.types.js";
import { renderListItemRow } from "./internals/list-item.render.js";
import { ListItemSwipe } from "./internals/list-item-swipe.js";
import { listItemStyles } from "./list-item.style.js";
import type {
  VuListitemActivateDetail,
  VuListitemSize,
  VuListitemSwipeChangeDetail,
  VuListitemSwipeSide,
} from "./list-item.types.js";
import { withComponentPresets } from "../internals/controllers/preset-controller.js";
import { reflectString } from "../internals/utils/reflect-string.js";
import { SlotPresenceController } from "../internals/controllers/slot-presence.js";
import { safeUrl } from "../internals/utils/safe-url.js";
import { resolveIsRtl } from "../internals/utils/dir.js";
import { hasLightChildrenInSlot } from "../internals/utils/slot.js";

export type {
  VuListitemActivateDetail,
  VuListitemSize,
  VuListitemSwipeChangeDetail,
  VuListitemSwipeSide,
} from "./list-item.types.js";

/**
 * @element vu-listitem
 *
 * @summary A list item component for use inside `<vu-list>`.
 *
 * @status stable
 * @since 0.1.0
 *
 * @documentation https://velkinui.com/docs/components/list
 * @dependency vu-avatar
 * @dependency vu-icon
 *
 * @slot - Primary label when the `label` prop is empty.
 * @slot hint - Secondary line; overrides string `hint` when assigned.
 * @slot start - Leading markup; overrides `avatar` when assigned.
 * @slot actions - Trailing controls (clicks do not activate the row).
 * @slot swipe-start - Actions uncovered at the start of the row by a touch or pen swipe. The row then also gets a button that shows them, for mouse, keyboard and screen reader users.
 * @slot swipe-end - The same at the end of the row; put a destructive action last.
 *
 * @property {string} label - Primary text when the default slot is empty.
 * @property {string} hint - Secondary line when the `hint` slot is empty.
 * @property {string} avatar - Leading image URL for `vu-avatar` when `start` is empty.
 * @property {string} name - Accessible name for the avatar image (falls back to `label`).
 * @property {string} value - Stable id for list selection (`vu-list` `selectedValues`). Default: `""`.
 * @property {string} subheader - When set, renders a sticky section header (non-interactive).
 * @property {string} href - When set, renders an anchor row.
 * @property {string} target - Anchor target (`_blank`, `_self`, …).
 * @property {string} rel - Anchor `rel` (auto `noopener noreferrer` for `_blank`).
 * @property {VuListitemSize} size - Row density; inherits from `<vu-list size>` when unset.
 * @property {boolean} selected - Selected visual for listbox selection modes.
 * @property {boolean} disabled - Disables activation; remains discoverable in listbox modes.
 * @property {VuListitemSwipeSide | ""} swipeOpen - Side whose swipe actions are showing. Only one row of a list is open at a time. Default: `""`.
 *
 * @method focus - Focuses the interactive row (`part="base"`).
 * @method activate - Dispatches `vu-activate` when not disabled or a subheader.
 *
 * @fires {CustomEvent<VuListitemActivateDetail>} vu-activate - Row activation (click, Enter, or parent list keyboard).
 *
 * @fires {CustomEvent<VuListitemSwipeChangeDetail>} vu-swipe-change - The user showed or hid the swipe actions, or opening another row hid them.
 *
 * @csspart subheader - Sticky section heading row.
 * @csspart base - Interactive row surface (`role="option"` or `listitem`, or anchor).
 * @csspart start - Leading cluster (avatar slot or `vu-avatar`).
 * @csspart avatar - `vu-avatar` when `avatar` is set.
 * @csspart stack - Label + hint column.
 * @csspart label - Primary line.
 * @csspart hint - Secondary line.
 * @csspart actions - Trailing actions slot wrapper.
 * @csspart swipe-start - Wrapper of the start swipe actions.
 * @csspart swipe-end - Wrapper of the end swipe actions.
 * @csspart swipe-toggle - Button that shows and hides swipe actions.
 * @csspart check - Trailing accent checkmark on a selected option (listbox modes).
 */
@customElement("vu-listitem")
@localized()
@withComponentPresets
export class VuListitem extends LitElement {
  /* Marks filled slots on the host so empty regions hide in every engine. */
  private readonly slotPresence = new SlotPresenceController(this);
  static override styles = listItemStyles;

  static dependencies: Record<string, CustomElementConstructor> = {
    "vu-avatar": VuAvatar,
    "vu-icon": VuIcon,
  };

  /** Primary text when the default slot is empty. */
  @property({ type: String })
  label = "";

  /** Secondary line when the `hint` slot is empty. */
  @property({ type: String })
  hint = "";

  /** Leading image URL for `vu-avatar` when the `start` slot is empty. */
  @property({ type: String })
  avatar = "";

  /** Accessible name for the avatar image (falls back to `label`). */
  @property({ type: String })
  name = "";

  /** Stable selection token consumed by `<vu-list>`. */
  @property(reflectString)
  value = "";

  /** When non-empty, renders a sticky section header instead of an interactive row. */
  @property({ type: String })
  subheader = "";

  /** When set, renders an anchor row. */
  @property({ type: String })
  href = "";

  /** Anchor target. */
  @property({ type: String })
  target = "";

  /** Anchor rel; defaults to `noopener noreferrer` when `target="_blank"`. */
  @property({ type: String })
  rel = "";

  /** Row density; omit to inherit `<vu-list size>`. */
  @property({ type: String, reflect: true })
  size?: VuListitemSize;

  /** Selected state for listbox modes (parent may assign). */
  @property({ type: Boolean, reflect: true })
  selected = false;

  /** Disables activation while keeping the row discoverable. */
  @property({ type: Boolean, reflect: true })
  disabled = false;

  /** Side whose swipe actions are showing. */
  @property(reflectString)
  swipeOpen: VuListitemSwipeSide | "" = "";

  /** @internal Roving tabindex from `<vu-list>`. */
  @property({ type: Number, attribute: false })
  itemTabIndex = -1;

  /** @internal `<vu-list size>` relay; reflected so host CSS can target it without :host-context. */
  @property({ type: String, reflect: true })
  listSize: VuListitemSize | "" = "";

  /** @internal Selection mode relayed from `<vu-list>` (SSR + first paint). */
  @property({ type: String, attribute: false })
  listSelectionMode: VuListSelectionMode | "" = "";

  @query('[part="base"]')
  private _base?: HTMLElement;

  private readonly _swipe = new ListItemSwipe(this);
  /** Server markup has no swipe actions; the first client render must match it. */
  private _hydrating = false;

  private get _subheaderText(): string {
    return String(this.subheader ?? "").trim();
  }

  private get _isSubheader(): boolean {
    return this._subheaderText.length > 0;
  }

  get _isLink(): boolean {
    return !!this.href.trim();
  }

  get _rowRole(): "listitem" | "option" | "group" {
    const mode = this._listContextSelection();
    if (mode === undefined) return "group";
    return mode === "none" ? "listitem" : "option";
  }

  _hasSwipe(side: VuListitemSwipeSide): boolean {
    return !this._hydrating && !this._isSubheader && hasLightChildrenInSlot(this, `swipe-${side}`);
  }

  get _canSwipe(): boolean {
    return !this.disabled && (this._hasSwipe("start") || this._hasSwipe("end"));
  }

  get _swipeSide(): VuListitemSwipeSide | "" {
    const side = this.swipeOpen;
    return side && !this.disabled && this._hasSwipe(side) ? side : "";
  }

  get _avatarSize(): VuAvatarSize {
    const size =
      this.size ??
      (this.listSize || null) ??
      (typeof this.closest === "function"
        ? (this.closest("vu-list")?.getAttribute("size") as VuListitemSize | null)
        : null) ??
      "md";
    if (size === "sm") return "sm";
    if (size === "lg") return "lg";
    return "md";
  }

  private _listContextSelection(): VuListSelectionMode | undefined {
    if (this.listSelectionMode) return this.listSelectionMode;
    if (typeof this.closest !== "function") return undefined;
    const list = this.closest("vu-list") as import("../list/list.js").VuList | null;
    if (!list) return undefined;
    return list.selection;
  }

  get _effectiveName(): string {
    return this.name.trim() || this.label.trim();
  }

  _effectiveRel(): string | undefined {
    const rel = this.rel.trim();
    if (rel) return rel;
    if (this.target === "_blank") return "noopener noreferrer";
    return undefined;
  }

  /* The slot marker also tells when swipe actions arrive or leave after the first render. */
  static override get observedAttributes(): string[] {
    return [...super.observedAttributes, "data-vu-slots"];
  }

  override attributeChangedCallback(name: string, old: string | null, value: string | null): void {
    super.attributeChangedCallback(name, old, value);
    if (name !== "data-vu-slots" || !this.hasUpdated) return;
    if (`${old} ${value}`.includes("swipe-")) this.requestUpdate();
  }

  override connectedCallback(): void {
    if (!this.hasUpdated) this._hydrating = !!this.shadowRoot;
    super.connectedCallback();
    this.toggleAttribute("data-subheader", this._isSubheader);
    if (this.hasUpdated) this._swipe.update();
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this._swipe.disconnect();
  }

  override willUpdate(changed: PropertyValues<this>): void {
    if (changed.has("disabled")) {
      if (this.disabled) {
        this.setAttribute("aria-disabled", "true");
      } else {
        this.removeAttribute("aria-disabled");
      }
    }
  }

  override updated(changed: PropertyValues<this>): void {
    if (changed.has("subheader")) {
      this.toggleAttribute("data-subheader", this._isSubheader);
    }
    if (this._hydrating) {
      this._hydrating = false;
      if (this._canSwipe) this.requestUpdate();
    }
    this._swipe.update();
    if (changed.has("swipeOpen") && this._swipeSide) this._closeOtherRows();
  }

  /** Focuses the interactive row. */
  override focus(options?: FocusOptions): void {
    this._base?.focus(options);
  }

  /** Dispatches `vu-activate` for parent list selection handling. */
  activate(): void {
    if (this.disabled || this._isSubheader) return;
    this.dispatchEvent(
      new CustomEvent<VuListitemActivateDetail>("vu-activate", {
        detail: { item: this },
        bubbles: true,
        composed: true,
      }),
    );
  }

  /** Shows the swipe actions of a side, or hides them. */
  _setSwipeOpen(side: VuListitemSwipeSide | ""): void {
    if (side === this.swipeOpen) return;
    /* The actions turn invisible: focus on one of them would be lost. */
    if (!side && this._swipe.hasFocus) this.focus({ preventScroll: true });
    this.swipeOpen = side;
    this.dispatchEvent(
      new CustomEvent<VuListitemSwipeChangeDetail>("vu-swipe-change", {
        detail: { item: this, side },
        bubbles: true,
        composed: true,
      }),
    );
  }

  private _closeOtherRows(): void {
    const list = this.closest("vu-list") as import("../list/list.js").VuList | null;
    for (const row of list?.getItems?.() ?? []) {
      if (row !== this && row.swipeOpen) row._setSwipeOpen("");
    }
  }

  private async _openForKeyboard(side: VuListitemSwipeSide): Promise<void> {
    this._setSwipeOpen(side);
    await this.updateComplete;
    this._swipe.focusActions(side);
  }

  /**
   * The actions sit inside the row's link, which some browsers follow for a click on them. The link
   * has no address until that click is over: `preventDefault()` would also stop a link, checkbox or
   * submit button among the actions.
   */
  _keepLinkClosed(): void {
    const link = this._base;
    if (!this._isLink || !link?.hasAttribute("href")) return;
    link.removeAttribute("href");
    setTimeout(() => {
      const href = this.disabled ? undefined : safeUrl(this.href, { source: "vu-listitem href" });
      if (href !== undefined && link.localName === "a") link.setAttribute("href", href);
    });
  }

  _onActionsClick(event: Event): void {
    event.stopPropagation();
    this._keepLinkClosed();
  }

  _onSwipeToggle(side: VuListitemSwipeSide, event: MouseEvent): void {
    event.stopPropagation();
    this._keepLinkClosed();
    if (this._swipeSide === side) this._setSwipeOpen("");
    /* A key press on the button counts no clicks. */
    else if (event.detail === 0) void this._openForKeyboard(side);
    else this._setSwipeOpen(side);
  }

  /** An action was picked: the row closes over it, and is not activated. */
  _onSwipeActionClick(event: Event): void {
    event.stopPropagation();
    this._keepLinkClosed();
    this._setSwipeOpen("");
  }

  _onSwipeActionKeydown(event: KeyboardEvent): void {
    if (this._onSwipeKey(event)) event.stopPropagation();
    else this._onActionsKeydown(event);
  }

  /** The arrow keys point at the side to show; the opposite one and Escape hide it again. */
  private _onSwipeKey(event: KeyboardEvent): boolean {
    if (!this._canSwipe || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) {
      return false;
    }
    const open = this._swipeSide;
    let side: VuListitemSwipeSide | "" = "";
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      side = (event.key === "ArrowRight") !== resolveIsRtl(this) ? "end" : "start";
      if (side === open || (!open && !this._hasSwipe(side))) return false;
    } else if (event.key !== "Escape" || !open) return false;
    event.preventDefault();
    if (open || !side) this._setSwipeOpen("");
    else void this._openForKeyboard(side);
    return true;
  }

  _onActivate(event: Event): void {
    if (this.disabled) {
      /* Disabled link rows render without `href`; also block any default action. */
      event.preventDefault();
      return;
    }
    if (this._swipeSide) {
      /* Tapping a row that is pushed aside only brings it back. */
      event.preventDefault();
      this._setSwipeOpen("");
      return;
    }
    const path = event.composedPath();
    const actions = this.renderRoot?.querySelector('[part="actions"]');
    if (actions && path.includes(actions)) return;
    if (this._isLink) {
      /* Let the browser navigate; still report activation so list selection stays in sync. */
      this.activate();
      return;
    }
    event.preventDefault();
    this.activate();
  }

  /** Keeps keys pressed on an action from the row and list, but not from a focus trap or overlay. */
  _onActionsKeydown(event: KeyboardEvent): void {
    if (event.key !== "Tab" && event.key !== "Escape") event.stopPropagation();
  }

  _onKeydown(event: KeyboardEvent): void {
    if (this._onSwipeKey(event)) {
      event.stopPropagation();
      return;
    }
    if (typeof this.closest === "function") {
      const list = this.closest("vu-list") as import("../list/list.js").VuList | null;
      if (list?.handleRowKeydown(this, event)) return;
    }
    /* Enter on a link row: native activation fires click → _onActivate (navigate + activate). */
    if (event.key === "Enter" && this._isLink) return;
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      this.activate();
    }
  }

  override render() {
    if (this._isSubheader) {
      return html` <div part="subheader" role="presentation">${this._subheaderText}</div> `;
    }

    return renderListItemRow(this);
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "vu-listitem": VuListitem;
  }
}
