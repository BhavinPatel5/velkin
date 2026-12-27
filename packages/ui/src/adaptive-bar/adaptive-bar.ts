import { LitElement, html, nothing, type PropertyValues } from "lit";
import { customElement, property, query, state } from "lit/decorators.js";
import { PopoverController } from "../internals/controllers/popover-controller.js";
import { OVERLAY_PRESET_DEFAULTS } from "../internals/controllers/popover-presets.js";
import { motionDurationMs, readMotionDurationMs } from "../internals/utils/motion.js";
import { cssVarToPx } from "../internals/utils/size-resolver.js";
import { ICONS } from "../internals/icon.js";
import { canUseRaf, canUseResizeObserver, isServer } from "../internals/utils/env.js";
import { getDeepActiveElement, isElementWithin } from "../internals/utils/focus.js";
import { queryFocusableIn } from "../internals/utils/focus-trap.js";
import {
  createMenuTypeaheadState,
  findFocusableDescendant,
  focusMenuRowAt,
  handleMenuKeydown,
  isMenuRowDisabled,
  resetMenuTypeahead,
  type MenuTypeaheadState,
} from "../internals/utils/menu.js";
import { VuIcon } from "../icon/icon.js";
import { VuAdaptiveItem } from "../adaptive-item/adaptive-item.js";
import { adaptiveBarMeasureLayout, adaptiveBarParsePx } from "./internals/adaptive-bar-measure.js";
import { AdaptiveBarMotion, LEAVING_SLOT } from "./internals/adaptive-bar-motion.js";
import { adaptiveBarStyles } from "./adaptive-bar.style.js";
import type {
  VuAdaptiveBarJustify,
  VuAdaptiveBarOpenChangeDetail,
  VuAdaptiveBarPlacement,
  VuAdaptiveBarSize,
} from "./adaptive-bar.types.js";
import type { VuAdaptiveItemSize } from "../adaptive-item/adaptive-item.types.js";
import { withComponentPresets } from "../internals/controllers/preset-controller.js";
import { ignoreNestedOpenEvents } from "../internals/utils/nested-open-events.js";

export type {
  VuAdaptiveBarJustify,
  VuAdaptiveBarOpenChangeDetail,
  VuAdaptiveBarPlacement,
  VuAdaptiveBarSize,
} from "./adaptive-bar.types.js";

/** `vu-button` puts this role on its inner button, where assistive tech looks for it. */
type RoleRelay = HTMLElement & { innerRole: string | null };

/**
 * The control of an item: a native one, or a component with a control in its shadow root (such as
 * `vu-button`). Components come before their own content.
 */
function itemControl(item: HTMLElement): HTMLElement | null {
  for (const el of [item, ...item.querySelectorAll<HTMLElement>("*")]) {
    if (el instanceof VuAdaptiveItem) continue;
    if ("innerRole" in el || (el.shadowRoot && queryFocusableIn(el.shadowRoot))) return el;
    if (findFocusableDescendant(el) === el) return el;
  }
  return null;
}

function setMenuRole(control: HTMLElement | null, on: boolean): void {
  if (!control) return;
  const role =
    "innerRole" in control ? (control as RoleRelay).innerRole : control.getAttribute("role");
  if (!on && role !== "menuitem") return;
  if ("innerRole" in control) (control as RoleRelay).innerRole = on ? "menuitem" : null;
  else if (on) control.setAttribute("role", "menuitem");
  else control.removeAttribute("role");
}

const ITEM_SELECTOR = "vu-adaptive-item, [data-adaptive-item]";

/**
 * @element vu-adaptive-bar
 *
 * @summary A responsive toolbar component that overflows extra items into a menu.
 *
 * @status stable
 * @since 0.1.0
 *
 * @documentation https://velkinui.com/docs/components/adaptive-bar
 * @dependency vu-icon
 * @dependency vu-adaptive-item
 *
 * @uiVModel menuOpen vu-open-change detail=open
 *
 * @slot - Default slot for bar items. Use `<vu-adaptive-item>` or any element with `data-adaptive-item`.
 * @slot overflow - Receives items that no longer fit in the main bar (assigned automatically).
 *
 * @property {VuAdaptiveBarSize} size - Bar padding, gap, and minimum height. Default: `"md"`.
 * @property {VuAdaptiveBarJustify} justify - Inline alignment of visible items. Default: `"start"`.
 * @property {boolean} menuOpen - Whether the overflow menu is open.
 * @property {boolean} fullyOverflowed - Read-only — true when every item is in the overflow menu.
 * @property {number} gapThreshold - Extra px buffer subtracted during measurement (padding/gaps are computed automatically). Default: `0`.
 * @property {string} moreLabel - Accessible name for the overflow trigger. Default: `"More"`.
 * @property {VuAdaptiveBarPlacement} placement - Preferred overflow popover side. Default: `"bottom"`.
 *
 * @fires {CustomEvent<VuAdaptiveBarOpenChangeDetail>} vu-open-change - Fired when the overflow menu opens or closes.
 * @method openMenu Opens the overflow menu.
 * @method closeMenu Closes the overflow menu.
 * @method toggleMenu Toggles the overflow menu state.
 * @method recalculateLayout Re-runs layout and overflow measurement.
 *
 * @csspart bar - Outer paint surface (background, border, shadow).
 * @csspart container - Inner flex row (padding, gap, item alignment).
 * @csspart items - Visible-item list wrapper (`role="list"` unless a plain `[data-adaptive-item]` is itself the interactive control, which cannot also be a listitem).
 * @csspart overflow-button - The overflow toggle button.
 * @csspart menu - The dropdown menu container.
 * @csspart menu-inner - Wrapper inside the dropdown menu.
 *
 * @cssproperty --adaptive-bar-bg - Bar background color.
 * @cssproperty --adaptive-bar-fg - Bar foreground color.
 * @cssproperty --adaptive-bar-py - Bar block padding.
 * @cssproperty --adaptive-bar-px - Bar inline padding.
 * @cssproperty --adaptive-bar-gap - Gap between bar items.
 * @cssproperty --adaptive-menu-bg - Overflow panel background.
 * @cssproperty --adaptive-menu-fg - Overflow panel foreground.
 * @cssproperty --adaptive-menu-radius - Overflow panel corner radius.
 */
@customElement("vu-adaptive-bar")
@withComponentPresets
export class VuAdaptiveBar extends LitElement {
  static override styles = adaptiveBarStyles;

  static dependencies: Record<string, CustomElementConstructor> = {
    "vu-icon": VuIcon,
    "vu-adaptive-item": VuAdaptiveItem,
  };

  private static _idCounter = 0;
  private readonly _autoId = `vu-adapt-bar-${VuAdaptiveBar._idCounter++}`;

  /** Bar padding, gap, and minimum height. */
  @property({ type: String, reflect: true })
  size: VuAdaptiveBarSize = "md";

  /** Inline alignment of visible items. */
  @property({ type: String, reflect: true })
  justify: VuAdaptiveBarJustify = "start";

  /** Whether the overflow menu is open. */
  @property({ type: Boolean })
  menuOpen = false;

  /** Extra px buffer subtracted during measurement. */
  @property({ type: Number })
  gapThreshold = 0;

  /** Accessible name for the overflow trigger. */
  @property({ type: String })
  moreLabel = "More";

  /** Preferred overflow popover side. */
  @property({ type: String, reflect: true })
  placement: VuAdaptiveBarPlacement = "bottom";

  /** @internal */
  @state()
  private _fullyOverflowed = false;

  /** @internal False when a plain item is its own control and therefore cannot carry `role="listitem"`. */
  @state()
  private _listSemantics = true;

  /** @internal Plain items whose `role="listitem"` this bar set (never touches consumer roles). */
  private readonly _ownedListitems = new WeakSet<HTMLElement>();

  /** True when every tracked item is in the overflow menu. */
  get fullyOverflowed(): boolean {
    return this._fullyOverflowed;
  }

  /** @internal */
  private _ro?: ResizeObserver;

  /** @internal */
  private _itemElements: HTMLElement[] = [];

  /** @internal */
  private _scheduled = false;

  /** @internal */
  private _mo?: MutationObserver;

  /** @internal */
  @query(".overflow-menu")
  private overflowMenuEl!: HTMLElement;

  /** @internal */
  @query('slot[name="overflow"]')
  private overflowSlotEl!: HTMLSlotElement;

  /** @internal */
  private readonly _menuTypeahead: MenuTypeaheadState = createMenuTypeaheadState();

  /** Stable overflow menu id derived from host `id` or an auto fallback. */
  private get _menuId(): string {
    return `${this.id || this._autoId}-menu`;
  }

  /** @internal */
  private dropdownPopover = new PopoverController(this, {
    /* Anchored to the "…" trigger (never the whole bar), end-aligned, content-sized. */
    getAnchor: () => this.shadowRoot?.querySelector<HTMLElement>(".overflow-btn") ?? this,
    getPopover: () => this.overflowMenuEl,
    cssVarLeft: "--adaptive-menu-left",
    cssVarTop: "--adaptive-menu-top",
    cssVarWidth: "--adaptive-menu-width",
    getPlacement: () => this.placement,
    getAlign: () => "end",
    getGap: () => cssVarToPx(this, "--adaptive-menu-gap-offset", 6),
    getPadding: () => cssVarToPx(this, "--adaptive-menu-viewport-pad", 8),
    getMatchAnchorWidth: () => false,
    getMaxWidthToViewport: () => true,
    getMaxWidthMode: () => "cap",
    getFlip: () => true,
    getFlipOrder: () => [],
    getPreset: () => OVERLAY_PRESET_DEFAULTS.chromeMenu,
    getAnimateReposition: () => true,
    getRepositionMs: () => motionDurationMs(readMotionDurationMs(this, "fast")),
    getCloseOnEscape: () => true,
    getCloseOnOutside: () => true,
    getRestoreFocusOnClose: () => true,
    focusOnOpen: () => this._focusOverflowItemAt(0),
    onOpenChange: (open) => {
      if (this.menuOpen !== open) this.menuOpen = open;
      if (!open) {
        resetMenuTypeahead(this._menuTypeahead);
        this._restoreFocusToTrigger();
      }
      this.dispatchEvent(
        new CustomEvent<VuAdaptiveBarOpenChangeDetail>("vu-open-change", {
          detail: { open },
          bubbles: true,
          composed: true,
        }),
      );
    },
  });

  /** @protected */
  protected override firstUpdated(_changedProperties: PropertyValues): void {
    super.firstUpdated(_changedProperties);
    this.dropdownPopover.refreshTargets();
    this._relayItemSize();
  }

  /** @protected */
  override updated(changed: PropertyValues<this>): void {
    if (changed.has("size")) this._relayItemSize();
    if (changed.has("placement")) this.dropdownPopover.refreshTargets();
    if (changed.has("size") || changed.has("gapThreshold")) this._scheduleMeasure();
    if (changed.has("menuOpen") && this.menuOpen !== this.dropdownPopover.open) {
      if (this.menuOpen) this.openMenu();
      else void this.dropdownPopover.closePopover();
    }
  }

  /**
   * The popover anchor is the (non-focusable) host, so the controller cannot restore
   * focus itself; move it to the overflow trigger when it sat on an overflow row.
   * @internal
   */
  private _restoreFocusToTrigger(): void {
    const btn = this.shadowRoot?.querySelector<HTMLElement>(".overflow-btn");
    if (!btn) return;
    const root = this.getRootNode();
    const active = getDeepActiveElement(
      root instanceof Document || root instanceof ShadowRoot ? root : document,
    );
    if (!active) return;
    const inMenu =
      isElementWithin(this.overflowMenuEl, active) ||
      this._itemElements.some(
        (item) => item.getAttribute("slot") === "overflow" && isElementWithin(item, active),
      );
    if (inMenu) btn.focus();
  }

  constructor() {
    super();
    ignoreNestedOpenEvents(this);
  }

  /** @protected */
  override connectedCallback() {
    super.connectedCallback();

    this.addEventListener("vu-resize", this._onItemSizeChange);

    this._collectItems();

    if (isServer) {
      return;
    }

    if (canUseResizeObserver()) {
      this._ro = new ResizeObserver(() => this._scheduleMeasure());
      this._ro.observe(this);
    }

    this._mo = new MutationObserver(() => {
      this._collectItems();
      this._relayItemSize();
    });
    this._mo.observe(this, { childList: true, subtree: true });

    this.updateComplete.then(() => this._measure());
  }

  /** @protected */
  override disconnectedCallback() {
    super.disconnectedCallback();
    this.removeEventListener("vu-resize", this._onItemSizeChange);
    this._ro?.disconnect();
    this._mo?.disconnect();
    resetMenuTypeahead(this._menuTypeahead);
    this._motion.flush();
  }

  /** @internal */
  private readonly _motion = new AdaptiveBarMotion((item) => {
    /* The app can have taken it out meanwhile. */
    if (!this._itemElements.includes(item)) return;
    item.setAttribute("slot", "overflow");
    this._applyPlainItemOverflowRole(item);
    this._clearPlainItemListRole(item);
  });

  /** @internal */
  private _onItemSizeChange = () => {
    /* `_measure` re-slots items, which makes them report `vu-resize` synchronously;
       re-scheduling from those would re-run `_measure` every frame. */
    if (this._measuring) return;
    this._scheduleMeasure();
  };

  /** @internal */
  private _measuring = false;

  /** @internal */
  private _relayItemSize() {
    const next: VuAdaptiveItemSize = this.size;
    for (const item of Array.from(this.querySelectorAll<VuAdaptiveItem>("vu-adaptive-item"))) {
      if (!item.hasAttribute("size")) {
        item.size = next;
      }
    }
  }

  /** @internal */
  private _collectItems() {
    const next = Array.from(this.querySelectorAll<HTMLElement>(ITEM_SELECTOR));
    for (const prev of this._itemElements) {
      if (!next.includes(prev)) this._clearPlainItemListRole(prev);
    }
    this._itemElements = next;
    this._syncPlainItemListRoles();
    this._scheduleMeasure();
  }

  /** @internal Plain `[data-adaptive-item]` children in the main row become listitems (`vu-adaptive-item` does this itself). */
  private _syncPlainItemListRoles() {
    let listOk = true;
    for (const el of this._itemElements) {
      if (el instanceof VuAdaptiveItem) continue;
      if (el.getAttribute("slot") === "overflow") {
        this._clearPlainItemListRole(el);
        continue;
      }
      if (this._ownedListitems.has(el)) continue;
      if (el.hasAttribute("role") || itemControl(el) === el) {
        /* A consumer role or an interactive element itself (`<button data-adaptive-item>`) cannot be a listitem. */
        if (el.getAttribute("role") !== "listitem") listOk = false;
        continue;
      }
      el.setAttribute("role", "listitem");
      this._ownedListitems.add(el);
    }
    if (this._listSemantics !== listOk) this._listSemantics = listOk;
  }

  /** @internal */
  private _clearPlainItemListRole(el: HTMLElement) {
    if (!this._ownedListitems.has(el)) return;
    this._ownedListitems.delete(el);
    if (el.getAttribute("role") === "listitem") el.removeAttribute("role");
  }

  /** @internal */
  private _scheduleMeasure() {
    if (this._scheduled || !canUseRaf()) return;
    this._scheduled = true;
    requestAnimationFrame(() => {
      this._scheduled = false;
      this._measure();
    });
  }

  /** @internal */
  private _measure() {
    this._measuring = true;
    try {
      this._measureNow();
    } finally {
      this._measuring = false;
    }
  }

  /** @internal */
  private _measureNow() {
    if (this._itemElements.length === 0) {
      this._fullyOverflowed = false;
      return;
    }

    const live = this._motion.live();
    for (const item of this._itemElements) {
      item.removeAttribute("slot");
      this._clearPlainItemOverflowRole(item);
    }

    const mainItems = this.shadowRoot?.querySelector<HTMLElement>(".main-items");
    const btn = this.shadowRoot?.querySelector<HTMLElement>(".overflow-btn");
    if (!mainItems || !btn) return;

    const prevDisplay = btn.style.display;
    const prevVisibility = btn.style.visibility;
    const prevPointerEvents = btn.style.pointerEvents;
    btn.style.display = "flex";
    btn.style.visibility = "hidden";
    btn.style.pointerEvents = "none";

    const itemGap = adaptiveBarParsePx(getComputedStyle(mainItems).gap);
    const rects = this._itemElements.map((el) => el.getBoundingClientRect());
    const itemWidths = rects.map((rect) => rect.width);
    const row = mainItems.parentElement!.getBoundingClientRect();
    const button = btn.getBoundingClientRect();
    const availableWidth = mainItems.clientWidth;
    const { hiddenCount, fullyOverflowed } = adaptiveBarMeasureLayout({
      itemWidths,
      itemGap,
      availableWidth,
      buffer: this.gapThreshold,
    });

    const showOverflow = hiddenCount > 0;
    btn.style.display = showOverflow ? "flex" : "none";
    btn.style.visibility = showOverflow ? "" : prevVisibility;
    btn.style.pointerEvents = showOverflow ? "" : prevPointerEvents;
    if (!showOverflow) {
      btn.style.display = prevDisplay || "none";
    }

    const hidden = this._itemElements.slice(this._itemElements.length - hiddenCount);
    this._motion.apply(
      { items: this._itemElements, rects, row, button, width: availableWidth, hidden },
      live,
      this.menuOpen,
    );
    this._syncPlainItemListRoles();

    this._fullyOverflowed = fullyOverflowed;

    if (!showOverflow) this.dropdownPopover.closePopover();
  }

  /** @internal */
  private _applyPlainItemOverflowRole(el: HTMLElement) {
    setMenuRole(itemControl(el), true);
  }

  /** @internal */
  private _clearPlainItemOverflowRole(el: HTMLElement) {
    setMenuRole(itemControl(el), false);
  }

  /** @internal */
  private get _overflowFocusables(): HTMLElement[] {
    const assigned = this.overflowSlotEl?.assignedElements({ flatten: true }) ?? [];
    return (
      assigned
        .filter((el): el is HTMLElement => el instanceof HTMLElement)
        /* A disabled `vu-adaptive-item` makes its content inert; skip it like any disabled row. */
        .filter((el) => !(el instanceof VuAdaptiveItem && el.disabled))
        /* No control: a disabled native button, or plain content. Neither can take the focus. */
        .map((el) => itemControl(el))
        .filter((el): el is HTMLElement => !!el && !isMenuRowDisabled(el))
    );
  }

  /** @internal */
  private _focusOverflowItemAt(index: number): void {
    focusMenuRowAt(this._overflowFocusables, index);
  }

  /** @internal */
  private _activeMenuElement(): Element | null {
    const root = this.getRootNode();
    const active =
      root instanceof Document || root instanceof ShadowRoot
        ? root.activeElement
        : document.activeElement;
    if (!(active instanceof HTMLElement) || !this.contains(active)) return null;
    return active;
  }

  /** @internal */
  private _onMenuKeydown = (event: KeyboardEvent): void => {
    if (event.key === "Tab" && !event.defaultPrevented) {
      // APG: focus parks on the trigger, then the browser's own Tab moves on from there.
      this.shadowRoot?.querySelector<HTMLElement>(".overflow-btn")?.focus();
      this.dropdownPopover.closeForTab();
      return;
    }
    handleMenuKeydown(
      event,
      this._overflowFocusables,
      this._activeMenuElement(),
      this._menuTypeahead,
      (index) => this._focusOverflowItemAt(index),
    );
  };

  /** Opens the overflow menu. */
  openMenu() {
    this._motion.flush();
    this.dropdownPopover.openPopover();
  }

  /** Closes the overflow menu. */
  closeMenu() {
    this.dropdownPopover.closePopover();
  }

  /** Toggles the overflow menu. */
  toggleMenu() {
    this._motion.flush();
    this.dropdownPopover.toggle();
  }

  /** Re-runs layout and overflow measurement. */
  recalculateLayout() {
    this._measure();
  }

  /** @internal */
  private _onOverflowClick = () => {
    this.toggleMenu();
  };

  /** @internal */
  private _onOverflowKeydown = (e: KeyboardEvent) => {
    // The menu is still opening and has not taken the focus yet: Tab closes it as it does inside.
    if (e.key === "Tab" && this.menuOpen) {
      this.dropdownPopover.closeForTab();
      return;
    }
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      this.toggleMenu();
    }
  };

  /** @protected */
  override render() {
    const icon = this._fullyOverflowed ? ICONS.menu : ICONS.ellipsis;

    return html`
      <div part="bar">
        <div class="main-container" part="container">
          <div class="main-items" role=${this._listSemantics ? "list" : nothing} part="items">
            <slot></slot>
          </div>

          <div class="spacer"></div>

          <button
            type="button"
            class="overflow-btn"
            part="overflow-button"
            aria-label=${this.moreLabel}
            aria-haspopup="menu"
            aria-expanded=${String(this.menuOpen)}
            aria-controls=${this._menuId}
            @click=${this._onOverflowClick}
            @keydown=${this._onOverflowKeydown}
          >
            <vu-icon icon=${icon} aria-hidden="true"></vu-icon>
          </button>
          <div class="leaving" inert><slot name=${LEAVING_SLOT}></slot></div>
        </div>
      </div>

      <div
        id=${this._menuId}
        class="overflow-menu"
        @toggle=${this.dropdownPopover.onToggle}
        @keydown=${this._onMenuKeydown}
        popover="manual"
        part="menu"
        role="menu"
        ?inert=${!this.menuOpen}
        aria-label=${this.moreLabel}
      >
        <div class="overflow-inner" part="menu-inner">
          <slot name="overflow"></slot>
        </div>
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "vu-adaptive-bar": VuAdaptiveBar;
  }
}
