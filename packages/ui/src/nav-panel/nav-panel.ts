import { LitElement, type PropertyValues } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import { canUseRaf } from "../internals/utils/env.js";
import { VuCheckbox } from "../checkbox/checkbox.js";
import { VuDivider } from "../divider/divider.js";
import { VuIcon } from "../icon/icon.js";
import { VuRadio } from "../radio/radio.js";
import { VuTooltip } from "../tooltip/tooltip.js";
import {
  buildNavPanelGroups,
  collectNavPanelGroupKeys,
  flattenNavPanelItems,
  isNavPanelCheckable,
  isNavPanelRailVisible,
  isNavPanelStatic,
  navPanelRowHint,
  navPanelRowValue,
  mergeNavPanelCollapsedGroups,
  moveNavPanelHeadingKey,
} from "./internals/nav-panel-groups.js";
import { isBrowserLinkEvent } from "../internals/utils/link-event.js";
import { MovingMark } from "../internals/utils/moving-mark.js";
import { captureNavPanelRail, clearNavPanelLabels } from "./internals/nav-panel-motion.js";
import { stepRovingIndex } from "./internals/nav-panel-keyboard.js";
import { renderNavPanel, type NavPanelRenderHost } from "./internals/nav-panel.render.js";
import { navPanelStyles } from "./nav-panel.style.js";
import type {
  VuNavPanelChangeDetail,
  VuNavPanelCollapseChangeDetail,
  VuNavPanelCollapsedHints,
  VuNavPanelHintPlacement,
  VuNavPanelItem,
  VuNavPanelSize,
} from "./nav-panel.types.js";
import { withComponentPresets } from "../internals/controllers/preset-controller.js";

export type {
  VuNavPanelChangeDetail,
  VuNavPanelCollapseChangeDetail,
  VuNavPanelCollapsedHints,
  VuNavPanelHintPlacement,
  VuNavPanelItem,
  VuNavPanelItemIconPosition,
  VuNavPanelItemKind,
  VuNavPanelSize,
} from "./nav-panel.types.js";
import { reflectString } from "../internals/utils/reflect-string.js";
import { SlotPresenceController } from "../internals/controllers/slot-presence.js";

/**
 * @element vu-nav-panel
 *
 * @summary A navigation panel component for drawer bodies with icon-rail collapse.
 *
 * @status stable
 * @since 0.1.0
 *
 * @documentation https://velkinui.com/docs/components/nav-panel
 * @dependency vu-icon
 * @dependency vu-tooltip
 *
 * @slot prepend - Content before rows inside the list body.
 * @slot append - Content after rows inside the list body.
 *
 * @csspart panel - Root list region.
 * @csspart body - Scrollable container for rows and groups.
 * @csspart prepend - Prepend slot wrapper.
 * @csspart append - Append slot wrapper.
 * @csspart list - Flat list container when items have no categories.
 * @csspart group - Wrapper for a category section.
 * @csspart heading - Clickable collapsible heading for a `category` group (hidden in icon rail).
 * @csspart header - Static section label from `kind="header"` items (hidden in icon rail).
 * @csspart divider - Separator row from `kind="divider"` items (hidden in icon rail).
 * @csspart state - Leading checkbox/radio cell for `kind="checkbox"` / `kind="radio"`.
 * @csspart chevron - Chevron icon in the heading.
 * @csspart group-content - Container of rows inside a category.
 * @csspart row - A single selectable row (`button` or `a`).
 * @csspart stack - Label and description column inside a row.
 * @csspart label - Primary row text.
 * @csspart description - Secondary row text.
 * @csspart badge - Optional trailing meta on a row.
 * @csspart icon - Leading or trailing icon on a row.
 * @csspart collapsed-hint - Per-row tooltip bubble when `collapsedHints="tooltip"` (`exportparts` from `<vu-tooltip>`).
 *
 * @cssproperty --nav-panel-width-collapsed - Icon-rail inline size (default `3.25rem`).
 * @cssproperty --np-panel-bg - Optional background (default `transparent`).
 * @cssproperty --np-panel-fg - Foreground when a custom background is set.
 *
 * @property {VuNavPanelItem[]} items - Rows to render; `kind` may be `header`/`divider`/`checkbox`/`radio`; shared `category` values create collapsible groups.
 * @property {string} value - Currently selected row key.
 * @property {Record<string, boolean>} collapsedGroups - Group collapsed-state map (`true` means collapsed).
 * @property {boolean} collapsed - Icon-rail mode; icon and checkable rows remain (headers, dividers, and group collapse triggers are hidden).
 *
 * @dependency vu-checkbox
 * @dependency vu-radio
 * @dependency vu-divider
 * @property {string} label - Accessible name for the listbox.
 * @property {VuNavPanelSize} size - Row density (`sm`, `md`, `lg`); relayed to rail tooltips.
 * @property {VuNavPanelCollapsedHints} collapsedHints - Icon-rail label reveal: per-row `vu-tooltip`, native `title`, or `none`.
 * @property {VuNavPanelHintPlacement} collapsedHintPlacement - Hint side for rail rows when `collapsedHints="tooltip"`.
 *
 * @method select - Sets the selected row by `value`.
 * @method collapse - Collapses to the icon rail.
 * @method expand - Expands from the icon rail.
 * @method toggleCollapse - Toggles icon-rail mode.
 * @method toggleGroup - Toggles or forces a group collapsed state.
 * @method expandAllGroups - Expands all known groups.
 * @method collapseAllGroups - Collapses all known groups.
 *
 * @fires {CustomEvent<VuNavPanelChangeDetail>} vu-change - When the selected row changes.
 * @fires {CustomEvent<VuNavPanelCollapseChangeDetail>} vu-collapse-change - When icon-rail `collapsed` flips.
 */
@customElement("vu-nav-panel")
@withComponentPresets
export class VuNavPanel extends LitElement {
  /* Marks filled slots on the host so empty regions hide in every engine. */
  private readonly slotPresence = new SlotPresenceController(this);
  static override styles = navPanelStyles;

  static dependencies: Record<string, CustomElementConstructor> = {
    "vu-icon": VuIcon,
    "vu-tooltip": VuTooltip,
    "vu-checkbox": VuCheckbox,
    "vu-radio": VuRadio,
    "vu-divider": VuDivider,
  };

  /** Rows to render; `kind` may be `header`/`divider`/`checkbox`/`radio`; shared `category` values create collapsible groups. */
  @property({ type: Array }) items: VuNavPanelItem[] = [];
  /** Currently selected row key. */
  @property(reflectString) value = "";
  /** Group collapsed-state map (`true` means collapsed). */
  @property({ type: Object }) collapsedGroups: Record<string, boolean> = {};
  /** Icon-rail mode; icon and checkable rows remain (headers, dividers, and group collapse triggers are hidden). */
  @property({ type: Boolean, reflect: true }) collapsed = false;
  /** Accessible name for the listbox. */
  @property({ type: String }) label = "Navigation";
  /** Row density (`sm`, `md`, `lg`). */
  @property({ type: String, reflect: true }) size: VuNavPanelSize = "md";
  /** Icon-rail label reveal: per-row `vu-tooltip`, native `title`, or `none`. */
  @property({ type: String, reflect: true }) collapsedHints: VuNavPanelCollapsedHints = "tooltip";
  /** Hint side for rail rows when `collapsedHints="tooltip"`. */
  @property({ type: String }) collapsedHintPlacement: VuNavPanelHintPlacement = "right";

  /** @internal Emits `vu-change` for the current row too; set by menus, where every tap counts. */
  emitCurrent = false;

  @state() private _rovingKey = "";

  private _ready = false;

  private readonly _mark = new MovingMark(this, {
    track: '[part="body"]',
    /* Checked rows are no single choice. */
    marked: '[part="row"][data-active]:not([aria-checked])',
    className: "mark",
  });

  /** Plays the change to or from the icon rail; set while that render runs. */
  private _playRail: (() => Promise<void>) | null = null;

  private get _renderHost(): NavPanelRenderHost {
    return this as unknown as NavPanelRenderHost;
  }

  private get _isRail(): boolean {
    return this.collapsed;
  }

  /** Sets the selected row by `value`. */
  select(next: string): void {
    if (this.value === next) return;
    this.value = next;
    const item = this._itemByValue(next);
    if (item) {
      this._emitChange({ value: next, item });
    }
  }

  /** Collapses to the icon rail. */
  collapse(): void {
    if (this.collapsed) return;
    this.collapsed = true;
  }

  /** Expands from the icon rail. */
  expand(): void {
    if (!this.collapsed) return;
    this.collapsed = false;
  }

  /** Toggles icon-rail mode. */
  toggleCollapse(): void {
    this.collapsed = !this.collapsed;
  }

  /** Toggles or forces a group collapsed state. */
  toggleGroup(groupKey: string, force?: boolean): void {
    const current = !!this.collapsedGroups[groupKey];
    const next = typeof force === "boolean" ? force : !current;
    this.collapsedGroups = {
      ...this.collapsedGroups,
      [groupKey]: next,
    };
  }

  /** Expands all known groups. */
  expandAllGroups(): void {
    const next: Record<string, boolean> = {};
    for (const key of collectNavPanelGroupKeys(this.items)) {
      next[key] = false;
    }
    this.collapsedGroups = next;
  }

  /** Collapses all known groups. */
  collapseAllGroups(): void {
    const next: Record<string, boolean> = {};
    for (const key of collectNavPanelGroupKeys(this.items)) {
      next[key] = true;
    }
    this.collapsedGroups = next;
  }

  override willUpdate(changed: PropertyValues<this>): void {
    if (changed.has("collapsed") && this._ready) this._playRail = captureNavPanelRail(this);
    let headingKey = "";
    if (changed.has("items")) {
      headingKey = moveNavPanelHeadingKey(this._rovingKey, changed.get("items"), this.items);
      const next = mergeNavPanelCollapsedGroups(
        this.items,
        this.collapsedGroups,
        /* A map that came with the new items has their keys already. */
        changed.has("collapsedGroups") ? undefined : changed.get("items"),
      );
      if (!this._recordsEqual(next, this.collapsedGroups)) {
        this.collapsedGroups = next;
      }
    }
    if (changed.has("value") || changed.has("items")) {
      this._syncRovingToValue();
      /* A heading that is still there stays the tab stop; it can have the focus. */
      if (headingKey && !changed.has("value")) this._rovingKey = headingKey;
    }
    if (
      changed.has("value") ||
      changed.has("items") ||
      changed.has("collapsed") ||
      changed.has("collapsedGroups")
    ) {
      this._ensureRovingRendered();
    }
  }

  /**
   * Keeps the roving tab stop on a rendered, reachable element: a row inside a
   * collapsed group hands it to that group's heading, and in icon-rail mode
   * (headings and icon-less rows hidden) it falls back to the first rail row.
   */
  private _ensureRovingRendered(): void {
    const groups = buildNavPanelGroups(this.items);
    const flat = flattenNavPanelItems(this.items, groups);
    const key = this._rovingKey;
    const isHeading = key.startsWith("heading:");
    const rowIndex = isHeading
      ? -1
      : flat.findIndex(
          (item, index) => !isNavPanelStatic(item) && this._itemValue(item, index) === key,
        );

    if (this._isRail) {
      const row = flat[rowIndex];
      if (row && isNavPanelRailVisible(row)) return;
      const first = flat.findIndex((item) => isNavPanelRailVisible(item));
      this._rovingKey = first >= 0 ? this._itemValue(flat[first]!, first) : "";
      return;
    }

    if (!groups || rowIndex < 0) return;
    let offset = 0;
    for (const group of groups) {
      if (rowIndex < offset + group.items.length) {
        if (this.collapsedGroups[group.key]) this._rovingKey = `heading:${group.key}`;
        return;
      }
      offset += group.items.length;
    }
  }

  override firstUpdated(): void {
    const markReady = (): void => {
      if (!this.isConnected) return;
      this._ready = true;
      this.toggleAttribute("data-ready", true);
    };
    if (!canUseRaf()) {
      markReady();
      return;
    }
    requestAnimationFrame(markReady);
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    clearNavPanelLabels(this.renderRoot);
  }

  override updated(changed: PropertyValues<this>): void {
    if (
      changed.has("value") ||
      changed.has("items") ||
      changed.has("collapsed") ||
      changed.has("collapsedGroups")
    ) {
      this._mark.settle();
    }
    void this._playRail?.();
    this._playRail = null;
    if (this._ready && changed.has("collapsed")) {
      this._emitCollapseChange({ collapsed: this.collapsed });
    }
  }

  private _recordsEqual(
    a: Record<string, boolean | number>,
    b: Record<string, boolean | number>,
  ): boolean {
    const keysA = Object.keys(a);
    const keysB = Object.keys(b);
    if (keysA.length !== keysB.length) return false;
    return keysA.every((key) => a[key] === b[key]);
  }

  private _queryRoot(): ParentNode | null {
    const root = this.shadowRoot ?? this.renderRoot;
    if (!root || typeof root.querySelectorAll !== "function") return null;
    return root;
  }

  private _emitChange(detail: VuNavPanelChangeDetail): void {
    this.dispatchEvent(
      new CustomEvent<VuNavPanelChangeDetail>("vu-change", {
        detail,
        bubbles: true,
        composed: true,
      }),
    );
  }

  private _emitCollapseChange(detail: VuNavPanelCollapseChangeDetail): void {
    this.dispatchEvent(
      new CustomEvent<VuNavPanelCollapseChangeDetail>("vu-collapse-change", {
        detail,
        bubbles: true,
        composed: true,
      }),
    );
  }

  private _itemValue(item: VuNavPanelItem, index: number): string {
    return navPanelRowValue(item, index);
  }

  private _itemByValue(value: string): VuNavPanelItem | null {
    const groups = buildNavPanelGroups(this.items);
    const flat = flattenNavPanelItems(this.items, groups);
    return (
      flat.find(
        (item, index) => !isNavPanelStatic(item) && this._itemValue(item, index) === value,
      ) ?? null
    );
  }

  private _rowAriaLabel(item: VuNavPanelItem): string {
    return navPanelRowHint(item);
  }

  private _rowDomId(itemValue: string): string {
    return `nav-panel-row-${itemValue.replace(/[^a-zA-Z0-9_-]/g, "-")}`;
  }

  private _onItemActivate(event: Event, item: VuNavPanelItem, index: number): void {
    if (isNavPanelStatic(item) || item.disabled) {
      event.preventDefault();
      return;
    }
    if (isBrowserLinkEvent(event as MouseEvent, event.currentTarget)) return;
    const next = this._itemValue(item, index);
    const checkable = isNavPanelCheckable(item);
    // Checkable rows must re-emit so menubar can toggle even when value is already set.
    if (!checkable && this.value === next && !this.emitCurrent) {
      event.preventDefault();
      return;
    }
    if (!item.href || checkable) event.preventDefault();
    if (!checkable && this.value !== next) this._mark.capture(event as MouseEvent);
    this.value = next;
    this._emitChange({ value: next, item });
  }

  private _getFocusableItems(): HTMLElement[] {
    const root = this._queryRoot();
    if (!root) return [];
    const items = Array.from(
      root.querySelectorAll<HTMLElement>(
        '[part="heading"], [part="row"]:not([aria-hidden="true"])',
      ),
    );

    return items.filter((el) => {
      if (el.getAttribute("part") !== "row") return true;
      const group = el.closest('[part="group"]');
      const content = group?.querySelector('[part="group-content"]');
      return !content?.hasAttribute("data-collapsed");
    });
  }

  private _syncRovingToValue(): void {
    /* A page that is not in the menu has no row: Tab would skip the whole panel. */
    if (this.value && this._itemByValue(this.value)) {
      this._rovingKey = this.value;
      return;
    }
    const groups = buildNavPanelGroups(this.items);
    const flat = flattenNavPanelItems(this.items, groups);
    const enabled = flat.findIndex((item) => !isNavPanelStatic(item) && !item.disabled);
    const index = enabled >= 0 ? enabled : flat.findIndex((item) => !isNavPanelStatic(item));
    this._rovingKey = index >= 0 ? this._itemValue(flat[index]!, index) : "";
  }

  private _rovingKeyFromElement(el: HTMLElement): string {
    if (el.dataset.itemValue) return el.dataset.itemValue;
    if (el.getAttribute("part") === "heading") {
      const key = el.closest<HTMLElement>('[part="group"]')?.dataset.key;
      return key ? `heading:${key}` : "";
    }
    return "";
  }

  private _onFocusIn = (event: FocusEvent): void => {
    const target = (event.target as HTMLElement).closest<HTMLElement>(
      '[part="row"], [part="heading"]',
    );
    if (!target) return;
    const next = this._rovingKeyFromElement(target);
    if (next) this._rovingKey = next;
  };

  private _onKeyDown = (event: KeyboardEvent): void => {
    const focusables = this._getFocusableItems();
    if (focusables.length === 0) return;

    const shadowActive = (this.renderRoot as ShadowRoot | null)
      ?.activeElement as HTMLElement | null;
    const headingEl = shadowActive?.closest<HTMLElement>('[part="heading"]');
    const activeEl = headingEl ?? shadowActive;
    if (!activeEl) return;

    let idx = focusables.indexOf(activeEl);
    if (idx < 0) {
      idx = focusables.findIndex((el) => this._rovingKeyFromElement(el) === this._rovingKey);
    }

    switch (event.key) {
      case "ArrowDown": {
        event.preventDefault();
        const next = stepRovingIndex(idx, 1, focusables.length);
        const el = focusables[next];
        if (el) {
          this._rovingKey = this._rovingKeyFromElement(el);
          el.focus();
        }
        break;
      }
      case "ArrowUp": {
        event.preventDefault();
        const prev = stepRovingIndex(idx, -1, focusables.length);
        const el = focusables[prev];
        if (el) {
          this._rovingKey = this._rovingKeyFromElement(el);
          el.focus();
        }
        break;
      }
      case "Home": {
        event.preventDefault();
        const el = focusables[0];
        if (el) {
          this._rovingKey = this._rovingKeyFromElement(el);
          el.focus();
        }
        break;
      }
      case "End": {
        event.preventDefault();
        const el = focusables[focusables.length - 1];
        if (el) {
          this._rovingKey = this._rovingKeyFromElement(el);
          el.focus();
        }
        break;
      }
      case "Enter":
      case " ": {
        if (headingEl) {
          event.preventDefault();
          const key = (headingEl.closest('[part="group"]') as HTMLElement | null)?.dataset.key;
          if (!key) return;
          this.toggleGroup(key);
          requestAnimationFrame(() => headingEl.focus());
          return;
        }

        const row = shadowActive?.closest<HTMLElement>('[part="row"]');
        const itemValue = row?.dataset.itemValue;
        if (!itemValue) return;

        const item = this._itemByValue(itemValue);
        if (!item || isNavPanelStatic(item) || item.disabled) return;

        // Enter on a link is left to the browser: its own click follows the link and keeps modifiers.
        if (event.key === "Enter" && row.hasAttribute("href")) return;
        event.preventDefault();
        row.click();
        break;
      }
    }
  };

  override render() {
    return renderNavPanel(this._renderHost);
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "vu-nav-panel": VuNavPanel;
  }
}
