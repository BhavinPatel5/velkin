import { localized } from "@lit/localize";
import { LitElement, type PropertyValues } from "lit";
import { customElement, property, query, state } from "lit/decorators.js";
import type { PopoverController } from "../internals/controllers/popover-controller.js";
import { StickyController } from "../internals/controllers/sticky-controller.js";
import { isClient } from "../internals/utils/env.js";
import { VuDrawer } from "../drawer/drawer.js";
import { VuIcon } from "../icon/icon.js";
import { VuDivider } from "../divider/divider.js";
import { VuNavPanel } from "../nav-panel/nav-panel.js";
import type { VuDrawerCloseDetail } from "../drawer/drawer.types.js";
import type { VuNavPanelChangeDetail } from "../nav-panel/nav-panel.types.js";
import { activateNavbarItem } from "./internals/navbar.activate.js";
import {
  navbarActivateFocusedRow,
  navbarBarLinkItems,
  navbarCloseNestedMenu,
  navbarFocusNestedMenuRow,
  navbarFocusTopMenuRow,
  navbarHoverHandlers,
  navbarOnBarSlotChange,
  navbarOnMenubarKeydown,
  navbarOnMenuRowClick,
  navbarOnMenuRowEnter,
  navbarOnMobileDrawerClose,
  navbarOnNavPanelChange,
  navbarOnNavPanelClick,
  navbarOnNestedMenuKeydown,
  navbarOnTopLinkClick,
  navbarOnTopLinkEnter,
  navbarOnTopLinkLeave,
  navbarOnTopMenuKeydown,
  navbarOpenNestedFromRow,
  type NavbarHandlerHost,
} from "./internals/navbar.handlers.js";
import { collectNavbarTopLinks, createNavbarTypeaheadState } from "./internals/navbar-keyboard.js";
import { buildNavbarLabels } from "./internals/navbar.labels.js";
import {
  navbarCloseDesktopMenus,
  navbarOnConnected,
  navbarOnDisconnected,
  navbarOnFirstUpdated,
  navbarOnLocationChange,
  navbarOnUpdated,
  navbarSyncResponsive,
  navbarWillUpdate,
  type NavbarLifecycleHost,
} from "./internals/navbar.lifecycle.js";
import type { NavbarOverlayHost } from "./internals/navbar.overlay.js";
import type { NavbarPathHost } from "./internals/navbar.paths.js";
import { resolveNavbarMenuTrigger } from "./internals/navbar-pointer.js";
import {
  createNavbarPopoverControllers,
  type NavbarPopoverSetupHost,
} from "./internals/navbar.popovers-setup.js";
import { renderNavbar } from "./internals/navbar.render.js";
import { syncNavbarIndicator } from "./internals/navbar.indicator.js";
import {
  navbarItemAtPath,
  navbarItemsToNavPanel,
  navbarNavPanelValue,
  navbarRootItems,
} from "./internals/navbar.utils.js";
import { navbarStyles } from "./navbar.style.js";
import { devWarnInvalidPropValue } from "../internals/utils/dev-warn.js";
import type {
  VuNavbarAlign,
  VuNavbarIndicator,
  VuNavbarItem,
  VuNavbarLabels,
  VuNavbarMenuTrigger,
  VuNavbarPlacement,
  VuNavbarSize,
  VuNavbarVariant,
} from "./navbar.types.js";
import { withComponentPresets } from "../internals/controllers/preset-controller.js";

import type {
  VuNavbarAction,
  VuNavbarActionContext,
  VuNavbarIcon,
  VuNavbarItemActivateDetail,
  VuNavbarNavigateDetail,
  VuNavbarPanelVariant,
  VuNavbarRouteMatch,
} from "./navbar.types.js";
import { SlotPresenceController } from "../internals/controllers/slot-presence.js";
export type {
  VuNavbarAction,
  VuNavbarActionContext,
  VuNavbarAlign,
  VuNavbarIcon,
  VuNavbarIndicator,
  VuNavbarItem,
  VuNavbarItemActivateDetail,
  VuNavbarNavigateDetail,
  VuNavbarLabels,
  VuNavbarMenuTrigger,
  VuNavbarPanelVariant,
  VuNavbarPlacement,
  VuNavbarRouteMatch,
  VuNavbarSize,
  VuNavbarVariant,
};

const NAVBAR_VARIANTS: readonly VuNavbarVariant[] = ["flat", "transparent"];
const NAVBAR_INDICATORS: readonly VuNavbarIndicator[] = ["pill", "none"];

/**
 * @element vu-navbar
 *
 * @summary A responsive navbar component with desktop menus and a mobile drawer.
 *
 * @status stable
 * @since 0.1.0
 *
 * @documentation https://velkinui.com/docs/components/navbar
 * @dependency vu-icon
 * @dependency vu-nav-panel
 * @dependency vu-drawer
 *
 * @uiVModel activeRoute vu-navigate detail=route
 *
 * @slot prepend - Content before navigation items on desktop.
 * @slot append - Content after navigation items on desktop.
 * @slot prepend-mobile - Content before navigation items in mobile mode.
 * @slot append-mobile - Content after navigation items in mobile mode.
 * @slot header - Header content for the mobile drawer.
 * @slot footer - Footer content for the mobile drawer.
 *
 * @property {VuNavbarItem[]} items - Full menu item model.
 * @property {VuNavbarVariant} variant - Bar surface: `flat` (default bar material) or `transparent` (over media heroes; gains the solid surface when stuck). Default: `"flat"`.
 * @property {VuNavbarSize} size - Bar height and link padding scale; also relays into flyout panels. Default: `"md"`.
 * @property {VuNavbarIndicator} indicator - Current-page top-level link affordance: `none` (full-strength text) or `pill` (adds a tinted pill). Default: `"none"`.
 * @property {boolean} contained - Centers the bar row with a max inline width. Default: `false`.
 * @property {string | null} activeRoute - Active route for highlighting (`activeroute` attr). Consumer-controlled unless `trackLocation` is set.
 * @property {boolean} trackLocation - Opt-in: sync `activeRoute` to `location.pathname` on connect, popstate, hashchange, and `history.pushState` / `replaceState` (installs a reference-counted history patch while any tracking navbar is connected) (`tracklocation` attr). Default: `false`.
 * @property {number} breakpoint - Mobile breakpoint in pixels. Default: `768`.
 * @property {boolean} isMobile - Mobile layout flag (`ismobile` attr).
 * @property {number} overflowThreshold - Minimum visible items before overflow mode. Default: `0`.
 * @property {boolean} pwaOverlay - Window-controls-overlay placement (`pwaoverlay` attr). Default: `false`.
 * @property {boolean} customEvent - Emits `vu-activate` instead of `vu-navigate` (`customevent` attr). Default: `false`.
 * @property {VuNavbarMenuTrigger} menuTrigger - Desktop submenu open interaction (`menutrigger` attr). Default: `"hover"`.
 * @property {VuNavbarPlacement} placement - Preferred side for top dropdown. Default: `"bottom"`.
 * @property {VuNavbarAlign} align - Alignment along the trigger edge. Default: `"start"`.
 * @property {boolean} sticky - Pins to the top of the scroll container. Default: `false`.
 * @property {boolean} condense - When `sticky` and scrolled, shortens the bar one chrome step and adds the sticky shadow. Default: `false`.
 * @property {string} drawerLabel - Mobile drawer accessible name (`drawerlabel` attr). Replaces the former `ariaLabel` override, which shadowed the host's native ARIA reflection.
 * @property {string} menuLabel - Mobile menu toggle accessible name (`menulabel` attr).
 * @property {string} closeLabel - Mobile drawer close accessible name (`closelabel` attr).
 * @property {string} menubarLabel - Desktop menubar row accessible name (`menubarlabel` attr).
 *
 * @method openMenu - Opens the mobile drawer menu.
 * @method closeMenu - Closes mobile drawer and desktop submenus. Choosing an item does this by itself, also one with an `href` such as `#prices`.
 * @method toggleMenu - Toggles the mobile drawer menu.
 * @method closeMenus - Closes all open menus.
 *
 * @fires {CustomEvent<VuNavbarNavigateDetail>} vu-navigate - When a route item is activated.
 * @fires {CustomEvent<VuNavbarItemActivateDetail>} vu-activate - When an item is activated in `customEvent` mode.
 *
 * @csspart nav-desktop - Desktop navigation container.
 * @csspart nav-mobile - Mobile navigation container.
 * @csspart nav-bar - Navigation bar container.
 * @csspart nav-link - Desktop top-level nav control.
 * @csspart top-menu - Desktop dropdown panel.
 * @csspart nested-menu - Nested flyout panel.
 *
 * @cssproperty --navbar-menu-left - Top menu inline position.
 * @cssproperty --navbar-menu-top - Top menu block position.
 * @cssproperty --navbar-submenu-left - Nested menu inline position.
 * @cssproperty --navbar-submenu-top - Nested menu block position.
 * @cssproperty --navbar-bg - Bar surface background.
 * @cssproperty --navbar-fg - Bar foreground.
 * @cssproperty --navbar-max-width - Max inline size when `contained`.
 */
@customElement("vu-navbar")
@localized()
@withComponentPresets
export class VuNavbar extends LitElement {
  /* Marks filled slots on the host so empty regions hide in every engine. */
  private readonly slotPresence = new SlotPresenceController(this);
  static override styles = navbarStyles;

  static dependencies: Record<string, CustomElementConstructor> = {
    "vu-icon": VuIcon,
    "vu-divider": VuDivider,
    "vu-nav-panel": VuNavPanel,
    "vu-drawer": VuDrawer,
  };

  /** Full menu item model. */
  @property({ type: Array }) items: VuNavbarItem[] = [];

  /** Bar surface: `flat` or `transparent` (over media heroes). */
  @property({ type: String, reflect: true }) variant: VuNavbarVariant = "flat";

  /** Bar height and link padding scale. */
  @property({ type: String, reflect: true }) size: VuNavbarSize = "md";

  /** Current-page top-level link affordance: `pill` (tinted pill) or `none`. */
  @property({ type: String, reflect: true }) indicator: VuNavbarIndicator = "none";

  /** Centers the bar row with a max inline width. */
  @property({ type: Boolean, reflect: true }) contained = false;

  /** Active route for highlighting. Consumer-controlled unless `trackLocation` is set. */
  @property({ type: String }) activeRoute: string | null = null;

  /**
   * Opt-in: keep `activeRoute` in sync with `location.pathname` (connect, popstate,
   * hashchange, pushState / replaceState). Off by default so a controlled `activeRoute`
   * (hash routers, server-rendered attribute) is never overwritten.
   */
  @property({ type: Boolean }) trackLocation = false;

  /** Mobile breakpoint in pixels. */
  @property({ type: Number }) breakpoint = 768;

  /** Mobile layout flag. */
  @property({ type: Boolean, reflect: true }) isMobile = false;

  /** Minimum visible items before overflow mode. */
  @property({ type: Number }) overflowThreshold = 0;

  /** Window-controls-overlay placement. */
  @property({ type: Boolean, reflect: true }) pwaOverlay = false;

  /** Emits `vu-activate` instead of `vu-navigate`. */
  @property({ type: Boolean, reflect: true }) customEvent = false;

  /** Desktop submenu open interaction. */
  @property({ type: String, reflect: true }) menuTrigger: VuNavbarMenuTrigger = "hover";

  /** Preferred side for top dropdown. */
  @property({ type: String, reflect: true }) placement: VuNavbarPlacement = "bottom";

  /** Alignment along the trigger edge. */
  @property({ type: String, reflect: true }) align: VuNavbarAlign = "start";

  /** Pins to the top of the scroll container. */
  @property({ type: Boolean, reflect: true }) sticky = false;

  /** When `sticky` and scrolled, shortens the bar one chrome step and adds the sticky shadow. */
  @property({ type: Boolean, reflect: true }) condense = false;

  /** Mobile drawer accessible name. (Native `ariaLabel` / `aria-label` now label the host.) */
  @property({ type: String }) drawerLabel = "";

  /** Mobile menu toggle accessible name. */
  @property({ type: String }) menuLabel = "";

  /** Mobile drawer close accessible name. */
  @property({ type: String }) closeLabel = "";

  /** Desktop menubar row accessible name. */
  @property({ type: String }) menubarLabel = "";

  /** Desktop open path (topId[/childId[/...]]). */
  @state() activePath: string[] = [];

  /** Roving tabindex: the top-level link that was focused last owns `tabindex="0"`. */
  @state() focusedIndex = 0;

  /** Whether the top dropdown popover is open */
  @state() topMenuOpen = false;

  /** Whether the nested flyout popover is open */
  @state() nestedMenuOpen = false;

  /** Desktop items that fit in the bar */
  @state() visibleItems: VuNavbarItem[] = [];

  /** Desktop items moved into the overflow menu */
  @state() overflowItems: VuNavbarItem[] = [];

  /** Last top submenu id for panel content while closing */
  @state() lastTopId: string | null = null;

  /** Last nested parent path for flyout content while closing */
  @state() lastNestedParentPath: string | null = null;

  /** Mobile drawer open */
  @state() drawerOpen = false;

  /**
   * Stuck detection (`sticky` + `condense`, or `sticky` + `variant="transparent"`). Mirrors a host
   * `stuck` attribute that drives the condensed height, the sticky shadow and the solid surface.
   */
  private readonly _sticky = new StickyController(this, {
    enabled: () => this.sticky && (this.condense || this.variant === "transparent"),
  });

  /** True while pinned at the top edge and scrolled away from the natural position. */
  get stuck(): boolean {
    return this._sticky.stuck;
  }

  /** True when a top submenu was recently open (hover chaining); not rendered. */
  lastTopHadSubmenuOpen = false;

  /** Overflow measurement flags; not rendered. */
  _isMeasuring = false;
  _measurementRequested = false;

  private static _idCounter = 0;
  readonly topMenuId = `vu-navbar-top-${VuNavbar._idCounter++}`;
  readonly nestedMenuId = `vu-navbar-nested-${VuNavbar._idCounter++}`;

  @query(".bar") barEl!: HTMLElement;
  @query('[part="top-menu"]') _topMenuEl!: HTMLElement;
  @query('[part="nested-menu"]') _nestedMenuEl!: HTMLElement;

  _topAnchorEl: HTMLElement | null = null;
  _nestedAnchorEl: HTMLElement | null = null;
  _pendingTopId: string | null = null;
  /** Move focus into the panel once it is shown (click / keyboard only, never hover). */
  _focusTopOnOpen = false;
  _focusNestedOnOpen = false;
  _ready = false;
  /** True while listening to location changes (`trackLocation`); not rendered. */
  _trackingLocation = false;
  _syncingTopPopover = false;
  _syncingNestedPopover = false;
  _overlayOpen = false;
  _hoverTopLink = false;
  _hoverTopMenu = false;
  _hoverNestedMenu = false;
  _openTimeout: number | null = null;
  _closeTimeout: number | null = null;

  readonly _menuTypeahead = createNavbarTypeaheadState();
  private readonly _winResize = () => navbarSyncResponsive(this._lifecycleHost);
  private readonly _onLocationChange = () => navbarOnLocationChange(this._lifecycleHost);

  private readonly _topPopover: PopoverController;
  private readonly _nestedPopover: PopoverController;

  constructor() {
    super();
    this.isMobile = isClient() && window.innerWidth <= this.breakpoint;
    const popovers = createNavbarPopoverControllers(this._popoverHost);
    this._topPopover = popovers.top;
    this._nestedPopover = popovers.nested;
  }

  private get _handlerHost(): NavbarHandlerHost {
    return this as unknown as NavbarHandlerHost;
  }

  private get _lifecycleHost(): NavbarLifecycleHost {
    return this as unknown as NavbarLifecycleHost;
  }

  private get _overlayHost(): NavbarOverlayHost {
    return this as unknown as NavbarOverlayHost;
  }

  private get _pathHost(): NavbarPathHost {
    return this as unknown as NavbarPathHost;
  }

  private get _popoverHost(): NavbarPopoverSetupHost {
    return this as unknown as NavbarPopoverSetupHost;
  }

  get effectiveMenuTrigger(): "hover" | "click" {
    return resolveNavbarMenuTrigger(this.menuTrigger);
  }

  get labels(): VuNavbarLabels {
    return buildNavbarLabels(this);
  }

  closeAfterActivate(): void {
    this._closeMobileDrawer();
    this._closeDesktopMenus();
  }

  refreshNestedPopoverTargets(): void {
    this._nestedPopover.refreshTargets();
  }

  get activeTopItem(): VuNavbarItem | undefined {
    const topId = this.activePath[0] ?? this.lastTopId;
    if (!topId) return undefined;
    return navbarItemAtPath(this._roots(), [topId]);
  }

  get isMegaPanel(): boolean {
    return this.activeTopItem?.panel === "mega";
  }

  get megaColumns(): number {
    return this.activeTopItem?.columns ?? 3;
  }

  _roots(): VuNavbarItem[] {
    return navbarRootItems(this.visibleItems, this.overflowItems);
  }

  get topMenuItems(): VuNavbarItem[] {
    const topId = this.activePath[0] ?? this.lastTopId;
    if (!topId) return [];
    return navbarItemAtPath(this._roots(), [topId])?.submenu ?? [];
  }

  get nestedMenuItems(): VuNavbarItem[] {
    const key =
      this.activePath.length >= 2
        ? this.activePath[this.activePath.length - 1]
        : this.lastNestedParentPath;
    if (!key) return [];
    return navbarItemAtPath(this._roots(), key.split("/"))?.submenu ?? [];
  }

  get navPanelItems() {
    return navbarItemsToNavPanel(this.items);
  }

  get navPanelValue(): string {
    return navbarNavPanelValue(this.activeRoute, this.items);
  }

  openMenu(): void {
    this.setDrawerOpen(true);
  }

  closeMenu(): void {
    this._closeMobileDrawer();
    this._closeDesktopMenus();
  }

  toggleMenu(): void {
    this.setDrawerOpen(!this.drawerOpen);
  }

  closeMenus(): void {
    this.closeMenu();
  }

  openTopMenu(): void {
    if (this.isMobile || !this._pendingTopId || !this._topAnchorEl) return;
    const item = navbarItemAtPath(this._roots(), [this._pendingTopId]);
    if (!item?.submenu?.length || item.disabled) return;
    this.activePath = [this._pendingTopId];
    this.lastTopId = this._pendingTopId;
    this.lastTopHadSubmenuOpen = true;
    this.topMenuOpen = true;
  }

  closeTopMenu(): void {
    this.topMenuOpen = false;
    this.nestedMenuOpen = false;
  }

  override connectedCallback(): void {
    super.connectedCallback();
    navbarOnConnected(this._lifecycleHost);
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    navbarOnDisconnected(this._lifecycleHost);
  }

  override firstUpdated(): void {
    navbarOnFirstUpdated(this._lifecycleHost);
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
    if (changed.has("variant") && !NAVBAR_VARIANTS.includes(this.variant)) {
      devWarnInvalidPropValue(this, "variant", this.variant, NAVBAR_VARIANTS, "flat");
      this.variant = "flat";
    }
    if (changed.has("indicator") && !NAVBAR_INDICATORS.includes(this.indicator)) {
      devWarnInvalidPropValue(this, "indicator", this.indicator, NAVBAR_INDICATORS, "none");
      this.indicator = "none";
    }
    navbarWillUpdate(this._lifecycleHost, changed);
  }

  protected override updated(changed: PropertyValues<this>): void {
    navbarOnUpdated(this._lifecycleHost, changed);
    const instant = changed.has("indicator") || changed.has("size") || changed.has("isMobile");
    if (
      instant ||
      changed.has("activeRoute") ||
      changed.has("visibleItems") ||
      changed.has("overflowItems")
    ) {
      this.syncIndicator(instant);
    }
  }

  override render() {
    return renderNavbar(this);
  }

  /** Re-measures the sliding current-page indicator (`instant` jumps without sliding). */
  syncIndicator(instant = false): void {
    syncNavbarIndicator(this.renderRoot, this.indicator, instant);
  }

  setVisibleItems(items: VuNavbarItem[]): void {
    this.visibleItems = items;
  }

  setOverflowItems(items: VuNavbarItem[]): void {
    this.overflowItems = items;
  }

  setDrawerOpen(open: boolean): void {
    this.drawerOpen = open;
  }

  onTopLinkEnter = (e: Event, item: VuNavbarItem, index: number): void =>
    navbarOnTopLinkEnter(this._handlerHost, e, item, index);

  onTopLinkLeave = (e: Event, item: VuNavbarItem): void => {
    navbarOnTopLinkLeave(this._handlerHost);
    void e;
    void item;
  };

  onTopLinkClick = (e: MouseEvent, item: VuNavbarItem, index: number): void =>
    navbarOnTopLinkClick(this._handlerHost, e, item, index);

  onTopMenuToggle = (e: Event): void => this._topPopover.onToggle(e);
  onTopMenuEnter = (): void => navbarHoverHandlers.onTopMenuEnter(this);
  onTopMenuLeave = (): void => navbarHoverHandlers.onTopMenuLeave(this);
  onNestedMenuToggle = (e: Event): void => this._nestedPopover.onToggle(e);
  onNestedMenuEnter = (): void => navbarHoverHandlers.onNestedMenuEnter(this);
  onNestedMenuLeave = (): void => navbarHoverHandlers.onNestedMenuLeave(this);

  onMenuRowEnter = (e: Event, item: VuNavbarItem, parentPath: string | null): void =>
    navbarOnMenuRowEnter(this._handlerHost, e, item, parentPath);

  onMenuRowClick = (e: Event, item: VuNavbarItem, parentPath: string | null): void =>
    navbarOnMenuRowClick(this._handlerHost, e, item, parentPath);

  onMobileDrawerClose = (e: CustomEvent<VuDrawerCloseDetail>): void =>
    navbarOnMobileDrawerClose(this._handlerHost, e);

  onBarSlotChange = (): void => navbarOnBarSlotChange(this._handlerHost);

  onNavPanelClick = (e: MouseEvent): void => navbarOnNavPanelClick(this._handlerHost, e);

  onNavPanelChange = (e: CustomEvent<VuNavPanelChangeDetail>): void =>
    navbarOnNavPanelChange(this._handlerHost, e);

  onMenubarKeydown = (e: KeyboardEvent): void => navbarOnMenubarKeydown(this._handlerHost, e);

  /** Tracks the focused top-level link for roving tabindex (Tab back returns to it). */
  onMenubarFocusIn = (e: FocusEvent): void => {
    const links = collectNavbarTopLinks(this.renderRoot);
    const origin = e.composedPath()[0];
    const idx = links.findIndex((link) => link === origin || link.contains(origin as Node));
    if (idx >= 0 && idx !== this.focusedIndex) this.focusedIndex = idx;
  };

  onTopMenuKeydown = (e: KeyboardEvent): void => navbarOnTopMenuKeydown(this._handlerHost, e);

  onNestedMenuKeydown = (e: KeyboardEvent): void => navbarOnNestedMenuKeydown(this._handlerHost, e);

  closeNestedMenu(): void {
    navbarCloseNestedMenu(this._handlerHost);
  }

  focusTopMenuRow(index: number): void {
    navbarFocusTopMenuRow(this._handlerHost, index);
  }

  focusNestedMenuRow(index: number): void {
    navbarFocusNestedMenuRow(this._handlerHost, index);
  }

  openNestedFromRow(row: HTMLElement): void {
    navbarOpenNestedFromRow(this._handlerHost, row);
  }

  activateFocusedRow(row: HTMLElement): void {
    navbarActivateFocusedRow(this._handlerHost, row);
  }

  closeDesktopMenus(): void {
    this._closeDesktopMenus();
  }

  activate = (item: VuNavbarItem, path: string | null, event?: Event): void => {
    activateNavbarItem(this, item, path, event);
  };

  _barLinkItems(): VuNavbarItem[] {
    return navbarBarLinkItems(this._handlerHost);
  }

  private _closeDesktopMenus(resetHoverState = true): void {
    navbarCloseDesktopMenus(this._lifecycleHost, resetHoverState);
  }

  private _closeMobileDrawer(): void {
    if (!this.isMobile) return;
    this.setDrawerOpen(false);
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "vu-navbar": VuNavbar;
  }
}
