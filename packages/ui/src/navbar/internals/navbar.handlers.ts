import { isBrowserLinkEvent } from "../../internals/utils/link-event.js";
import type { MenuTypeaheadState } from "../../internals/utils/menu.js";
import type { VuNavPanel } from "../../nav-panel/nav-panel.js";
import type { VuNavPanelChangeDetail } from "../../nav-panel/nav-panel.types.js";
import type { VuDrawerCloseDetail } from "../../drawer/drawer.types.js";
import { activateNavbarItem, type NavbarActivateHost } from "./navbar.activate.js";
import {
  clearNavbarHoverTimeouts,
  onNavbarNestedMenuEnter,
  onNavbarNestedMenuLeave,
  onNavbarTopLinkEnter,
  onNavbarTopLinkLeave,
  onNavbarTopMenuEnter,
  onNavbarTopMenuLeave,
  type NavbarHoverHost,
} from "./navbar.hover.js";
import {
  collectNavbarMenuRows,
  collectNavbarTopLinks,
  focusNavbarMenuRowAt,
  handleNavbarMenubarKeydown,
  handleNavbarMenuPanelKeydown,
  resetNavbarMenuRowTabindex,
  resetNavbarTypeahead,
  type NavbarKeyboardHost,
} from "./navbar-keyboard.js";
import { measureNavbarOverflow, type NavbarOverflowMeasureHost } from "./navbar.overflow.js";
import { collapseNavbarTo, openNavbarNested, type NavbarPathHost } from "./navbar.paths.js";
import type { PopoverController } from "../../internals/controllers/popover-controller.js";
import { VU_NAVBAR_OVERFLOW_ID, type VuNavbarItem } from "../navbar.types.js";
import { navbarItemAtPath, navbarItemId, navbarPath } from "./navbar.utils.js";

/** Host surface for navbar interaction handlers. */
export type NavbarHandlerHost = NavbarHoverHost &
  NavbarPathHost &
  NavbarKeyboardHost &
  NavbarActivateHost &
  NavbarOverflowMeasureHost & {
    readonly items: VuNavbarItem[];
    readonly visibleItems: VuNavbarItem[];
    readonly overflowItems: VuNavbarItem[];
    readonly effectiveMenuTrigger: "hover" | "click";
    readonly isMegaPanel: boolean;
    readonly isMobile: boolean;
    readonly topMenuOpen: boolean;
    readonly navPanelValue: string;
    nestedMenuOpen: boolean;
    lastTopHadSubmenuOpen: boolean;
    activePath: string[];
    /** Set by click/keyboard opens: focus moves into the panel once it is shown (never on hover). */
    _focusTopOnOpen: boolean;
    _focusNestedOnOpen: boolean;
    _pendingTopId: string | null;
    _topAnchorEl: HTMLElement | null;
    _topMenuEl: HTMLElement;
    _nestedMenuEl: HTMLElement;
    _menuTypeahead: MenuTypeaheadState;
    _topPopover: PopoverController;
    _nestedPopover: PopoverController;
    _isMeasuring: boolean;
    barEl: HTMLElement;
    renderRoot: HTMLElement | DocumentFragment;
    openTopMenu(): void;
    closeDesktopMenus(): void;
    setDrawerOpen(open: boolean): void;
    focusTopMenuRow(index: number): void;
    focusNestedMenuRow(index: number): void;
    _closeDesktopMenus(resetHoverState?: boolean): void;
    _barLinkItems(): VuNavbarItem[];
    _roots(): VuNavbarItem[];
    requestUpdate(): unknown;
  };

type UpdateCompleteHost = { updateComplete: Promise<unknown> };

/** Opens the top panel from a click or key press and moves focus into it. */
function navbarOpenTopMenuWithFocus(host: NavbarHandlerHost): void {
  const wasOpen = host.topMenuOpen;
  host._focusTopOnOpen = true;
  host.openTopMenu();
  if (!host.topMenuOpen || wasOpen) {
    host._focusTopOnOpen = false;
    // Already open (switching menus): the popover will not open again.
    if (host.topMenuOpen) {
      void (host as unknown as UpdateCompleteHost).updateComplete.then(() =>
        host.focusTopMenuRow(0),
      );
    }
  }
}

/** Opens a nested flyout from a click or key press and moves focus into it. */
function navbarOpenNestedWithFocus(
  host: NavbarHandlerHost,
  item: VuNavbarItem,
  el: HTMLElement,
  parentPath: string | null,
): void {
  const wasOpen = host.nestedMenuOpen;
  host._focusNestedOnOpen = true;
  openNavbarNested(host, item, el, parentPath);
  if (!host.nestedMenuOpen || wasOpen) {
    host._focusNestedOnOpen = false;
    if (host.nestedMenuOpen) {
      void (host as unknown as UpdateCompleteHost).updateComplete.then(() =>
        host.focusNestedMenuRow(0),
      );
    }
  }
}

function navbarIsBrowserLinkClick(e: Event): boolean {
  return isBrowserLinkEvent(e as MouseEvent, e.currentTarget);
}

/** The app handles these links itself, so the browser must not follow them as well. */
function navbarPreventLinkDefault(host: NavbarHandlerHost, e: Event, item: VuNavbarItem): void {
  if (item.action || host.customEvent || item.route) e.preventDefault();
}

export function navbarOnTopLinkEnter(
  host: NavbarHandlerHost,
  e: Event,
  item: VuNavbarItem,
  _index: number,
): void {
  const id = navbarItemId(item);
  if (!item.submenu?.length) {
    if (host.topMenuOpen) host._closeDesktopMenus(false);
    return;
  }
  if (host.effectiveMenuTrigger === "hover") {
    // Coming from another button or from the panel, a close is still pending.
    host._hoverTopLink = true;
    clearNavbarHoverTimeouts(host);
  }
  if (host.activePath[0] === id && host.topMenuOpen) return;
  host._pendingTopId = id;
  host._topAnchorEl = e.currentTarget as HTMLElement;
  if (host.effectiveMenuTrigger === "hover") {
    if (host.topMenuOpen || host.lastTopHadSubmenuOpen) {
      host.openTopMenu();
      return;
    }
    onNavbarTopLinkEnter(host);
  }
}

export function navbarOnTopLinkLeave(host: NavbarHandlerHost): void {
  onNavbarTopLinkLeave(host);
}

export function navbarOnTopLinkClick(
  host: NavbarHandlerHost,
  e: MouseEvent,
  item: VuNavbarItem,
  _index: number,
): void {
  if (navbarIsBrowserLinkClick(e)) return;
  const el = e.currentTarget as HTMLElement;
  if (el instanceof HTMLAnchorElement) navbarPreventLinkDefault(host, e, item);
  const id = navbarItemId(item);
  if (item.disabled) {
    e.preventDefault();
    return;
  }
  if (item.submenu?.length && !item.route && !item.action) {
    e.preventDefault();
    host._pendingTopId = id;
    host._topAnchorEl = el;
    if (host.activePath[0] === id && host.topMenuOpen) host._closeDesktopMenus();
    else navbarOpenTopMenuWithFocus(host);
    return;
  }
  activateNavbarItem(host, item, id, e);
}

export function navbarOnMenuRowEnter(
  host: NavbarHandlerHost,
  e: Event,
  item: VuNavbarItem,
  parentPath: string | null,
): void {
  if (host.isMegaPanel) {
    collapseNavbarTo(host, parentPath);
    return;
  }
  if (!item.submenu?.length) {
    collapseNavbarTo(host, parentPath);
    return;
  }
  const el = e.currentTarget as HTMLElement;
  const p = navbarPath(parentPath, item);
  if (host.activePath[host.activePath.length - 1] === p) return;
  openNavbarNested(host, item, el, parentPath);
}

export function navbarOnMenuRowClick(
  host: NavbarHandlerHost,
  e: Event,
  item: VuNavbarItem,
  parentPath: string | null,
): void {
  e.stopPropagation();
  if (navbarIsBrowserLinkClick(e)) return;
  if (e.currentTarget instanceof HTMLAnchorElement) navbarPreventLinkDefault(host, e, item);
  if (item.disabled) {
    e.preventDefault();
    return;
  }
  if (item.submenu?.length && !item.action) {
    navbarOpenNestedWithFocus(host, item, e.currentTarget as HTMLElement, parentPath);
    return;
  }
  activateNavbarItem(host, item, navbarPath(parentPath, item), e);
}

export function navbarOnMobileDrawerClose(
  host: NavbarHandlerHost,
  e: CustomEvent<VuDrawerCloseDetail>,
): void {
  // `vu-close` bubbles: content inside the drawer (an alert, a tooltip) fires it too.
  if (e.target !== e.currentTarget) return;
  if (!e.defaultPrevented) host.setDrawerOpen(false);
}

export function navbarOnBarSlotChange(host: NavbarHandlerHost): void {
  host.requestUpdate();
  if (!host.isMobile && host.barEl && !host._isMeasuring) {
    measureNavbarOverflow(host);
  }
}

export function navbarOnNavPanelChange(
  host: NavbarHandlerHost,
  e: CustomEvent<VuNavPanelChangeDetail>,
): void {
  e.stopPropagation();
  const { value } = e.detail;
  if (!value) return;
  const item = navbarItemAtPath(host.items, value.split("/"));
  if (!item || item.disabled) return;
  const panel = e.currentTarget as VuNavPanel;
  activateNavbarItem(host, item, value, e);
  // The panel marks the tapped row by itself; only the active route may stay marked.
  panel.value = host.navPanelValue;
}

/** Keeps the browser from loading rows the app handles, like the desktop links do. */
export function navbarOnNavPanelClick(host: NavbarHandlerHost, e: MouseEvent): void {
  const row = e
    .composedPath()
    .find((n): n is HTMLElement => n instanceof HTMLElement && !!n.dataset.itemValue);
  if (!row || isBrowserLinkEvent(e, row)) return;
  const item = navbarItemAtPath(host.items, row.dataset.itemValue!.split("/"));
  if (item && (item.action || host.customEvent || item.route)) e.preventDefault();
}

export function navbarOnMenubarKeydown(host: NavbarHandlerHost, e: KeyboardEvent): void {
  // The menu is still opening and has not taken the focus yet.
  if (host.topMenuOpen && host._focusTopOnOpen && navbarCloseOnTab(host, e)) return;
  const links = collectNavbarTopLinks(host.renderRoot);
  handleNavbarMenubarKeydown(
    e,
    links,
    host,
    (index) => !!host._barLinkItems()[index]?.submenu?.length,
    (index) => {
      const item = host._barLinkItems()[index];
      if (!item) return;
      host._pendingTopId = navbarItemId(item);
      host._topAnchorEl = links[index] ?? null;
      navbarOpenTopMenuWithFocus(host);
    },
  );
}

/** APG: Tab closes the menus. Focus parks on the owning link, then the browser's Tab moves on. */
function navbarCloseOnTab(host: NavbarHandlerHost, e: KeyboardEvent): boolean {
  if (e.key !== "Tab" || e.defaultPrevented) return false;
  // Rows stay on screen while the panel animates out; they must not take this Tab.
  resetNavbarMenuRowTabindex(collectNavbarMenuRows(host._topMenuEl));
  resetNavbarMenuRowTabindex(collectNavbarMenuRows(host._nestedMenuEl));
  host._topAnchorEl?.focus();
  host._nestedPopover.closeForTab();
  host._topPopover.closeForTab();
  host._closeDesktopMenus();
  return true;
}

export function navbarOnTopMenuKeydown(host: NavbarHandlerHost, e: KeyboardEvent): void {
  if (navbarCloseOnTab(host, e)) return;
  const rows = collectNavbarMenuRows(host._topMenuEl);
  handleNavbarMenuPanelKeydown(
    e,
    rows,
    host._menuTypeahead,
    host,
    (index) => host.focusTopMenuRow(index),
    false,
  );
}

export function navbarOnNestedMenuKeydown(host: NavbarHandlerHost, e: KeyboardEvent): void {
  if (navbarCloseOnTab(host, e)) return;
  const rows = collectNavbarMenuRows(host._nestedMenuEl);
  handleNavbarMenuPanelKeydown(
    e,
    rows,
    host._menuTypeahead,
    host,
    (index) => host.focusNestedMenuRow(index),
    true,
  );
}

export function navbarCloseNestedMenu(host: NavbarHandlerHost): void {
  const nestedPath = host.activePath[host.activePath.length - 1] ?? "";
  host.nestedMenuOpen = false;
  if (host.activePath.length > 1) {
    host.activePath = host.activePath.slice(0, 1);
  }
  void (host as unknown as { updateComplete: Promise<unknown> }).updateComplete.then(() => {
    const rows = collectNavbarMenuRows(host._topMenuEl);
    const idx = rows.findIndex((row) => row.dataset.path === nestedPath);
    host.focusTopMenuRow(idx >= 0 ? idx : 0);
  });
}

export function navbarFocusTopMenuRow(host: NavbarHandlerHost, index: number): void {
  host._focusTopOnOpen = false;
  const rows = collectNavbarMenuRows(host._topMenuEl);
  resetNavbarTypeahead(host._menuTypeahead);
  focusNavbarMenuRowAt(rows, index);
}

export function navbarFocusNestedMenuRow(host: NavbarHandlerHost, index: number): void {
  host._focusNestedOnOpen = false;
  const rows = collectNavbarMenuRows(host._nestedMenuEl);
  resetNavbarTypeahead(host._menuTypeahead);
  focusNavbarMenuRowAt(rows, index);
}

export function navbarOpenNestedFromRow(host: NavbarHandlerHost, row: HTMLElement): void {
  const path = row.dataset.path;
  if (!path) return;
  const segments = path.split("/");
  const item = navbarItemAtPath(host._roots(), segments);
  if (!item?.submenu?.length) return;
  const parentPath =
    segments.length <= 1 ? (host.activePath[0] ?? null) : segments.slice(0, -1).join("/");
  navbarOpenNestedWithFocus(host, item, row, parentPath);
}

export function navbarActivateFocusedRow(host: NavbarHandlerHost, row: HTMLElement): void {
  const item = navbarItemAtPath(host._roots(), row.dataset.path?.split("/") ?? []);
  // Like a click: a row with a submenu opens it.
  if (item?.submenu?.length && !item.action && !item.disabled && !host.isMegaPanel) {
    navbarOpenNestedFromRow(host, row);
    return;
  }
  // Links: synthesize the click so href-only items navigate natively; the click
  // handler still prevents default for action / route / customEvent items.
  if (!item || row instanceof HTMLAnchorElement) {
    row.click();
    return;
  }
  activateNavbarItem(host, item, row.dataset.path!);
}

export function navbarBarLinkItems(host: NavbarHandlerHost): VuNavbarItem[] {
  const items = [...host.visibleItems];
  if (host.overflowItems.length) {
    items.push({
      id: VU_NAVBAR_OVERFLOW_ID,
      submenu: host.overflowItems,
    });
  }
  return items;
}

export const navbarHoverHandlers = {
  onTopMenuEnter: (host: NavbarHoverHost) => onNavbarTopMenuEnter(host),
  onTopMenuLeave: (host: NavbarHoverHost) => onNavbarTopMenuLeave(host),
  onNestedMenuEnter: (host: NavbarHoverHost) => onNavbarNestedMenuEnter(host),
  onNestedMenuLeave: (host: NavbarHoverHost) => onNavbarNestedMenuLeave(host),
};
