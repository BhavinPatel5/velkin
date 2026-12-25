import type { PropertyValues } from "lit";
import type { PopoverController } from "../../internals/controllers/popover-controller.js";
import { canUseRaf, canUseResizeObserver, isClient } from "../../internals/utils/env.js";
import { releaseFocusWithin } from "../../internals/utils/focus.js";
import { acquireNavbarHistoryPatch, releaseNavbarHistoryPatch } from "./navbar.history.js";
import { clearNavbarHoverTimeouts, type NavbarHoverHost } from "./navbar.hover.js";
import type { MenuTypeaheadState } from "../../internals/utils/menu.js";
import { resetNavbarTypeahead } from "./navbar-keyboard.js";
import { measureNavbarOverflow, type NavbarOverflowMeasureHost } from "./navbar.overflow.js";
import {
  applyNavbarNestedPopover,
  applyNavbarTopPopover,
  syncNavbarDismissStack,
  teardownNavbarDismissOnly,
  type NavbarOverlayHost,
} from "./navbar.overlay.js";
import type { VuNavbarItem } from "../navbar.types.js";

/** Host surface for navbar lifecycle and reactive updates. */
export type NavbarLifecycleHost = NavbarOverlayHost &
  NavbarHoverHost &
  NavbarOverflowMeasureHost & {
    readonly breakpoint: number;
    readonly items: VuNavbarItem[];
    readonly overflowThreshold: number;
    readonly placement: string;
    readonly align: string;
    readonly sticky: boolean;
    readonly condense: boolean;
    isMobile: boolean;
    topMenuOpen: boolean;
    nestedMenuOpen: boolean;
    activePath: string[];
    lastTopHadSubmenuOpen: boolean;
    activeRoute: string | null;
    readonly trackLocation: boolean;
    /** True while this navbar listens to location changes (`trackLocation`). */
    _trackingLocation: boolean;
    barEl: HTMLElement;
    _ready: boolean;
    readonly hasUpdated: boolean;
    _isMeasuring: boolean;
    _measurementRequested: boolean;
    _menuTypeahead: MenuTypeaheadState;
    _topPopover: PopoverController;
    _nestedPopover: PopoverController;
    _resizeObs?: ResizeObserver;
    _overlayHost: NavbarOverlayHost;
    _winResize: () => void;
    _onLocationChange: () => void;
    _closeDesktopMenus(resetHoverState?: boolean): void;
    setDrawerOpen(open: boolean): void;
    syncIndicator(instant?: boolean): void;
  };

export function navbarOnConnected(host: NavbarLifecycleHost): void {
  if (!isClient()) return;
  window.addEventListener("resize", host._winResize, { passive: true });
  navbarSyncLocationTracking(host);
  // Re-attach (reparent / portal): firstUpdated will not run again, so restore
  // what disconnectedCallback tore down.
  if (host.hasUpdated) {
    host._ready = true;
    navbarBoot(host);
  }
}

export function navbarOnDisconnected(host: NavbarLifecycleHost): void {
  if (isClient()) {
    window.removeEventListener("resize", host._winResize);
  }
  navbarStopLocationTracking(host);
  clearNavbarHoverTimeouts(host);
  host._resizeObs?.disconnect();
  if (host._overlayOpen) teardownNavbarDismissOnly(host._overlayHost);
  host._ready = false;
}

export function navbarOnFirstUpdated(host: NavbarLifecycleHost): void {
  host._ready = true;
  navbarBoot(host);
}

/** Deferred setup: responsive state, popover targets, sticky + overflow observers. */
function navbarBoot(host: NavbarLifecycleHost): void {
  const boot = () => {
    if (!(host as unknown as Element).isConnected) return;
    navbarSyncResponsive(host);
    host._topPopover.refreshTargets();
    host._nestedPopover.refreshTargets();
    navbarEnsureOverflowObserver(host);
    host.syncIndicator(true);
  };
  if (canUseRaf()) requestAnimationFrame(boot);
  else queueMicrotask(boot);
}

export function navbarWillUpdate(host: NavbarLifecycleHost, changed: PropertyValues): void {
  const closingTop =
    changed.has("topMenuOpen") && changed.get("topMenuOpen") === true && !host.topMenuOpen;
  const closingNested =
    changed.has("nestedMenuOpen") && changed.get("nestedMenuOpen") === true && !host.nestedMenuOpen;
  if (closingTop || closingNested) {
    const menus = host as NavbarLifecycleHost & {
      _topMenuEl?: HTMLElement;
      _nestedMenuEl?: HTMLElement;
      _topAnchorEl?: HTMLElement | null;
      _nestedAnchorEl?: HTMLElement | null;
    };
    releaseFocusWithin(menus._topMenuEl, menus._topAnchorEl);
    releaseFocusWithin(menus._nestedMenuEl, menus._topAnchorEl ?? menus._nestedAnchorEl);
  }

  if (changed.has("breakpoint") && isClient()) {
    const nextMobile = window.innerWidth <= host.breakpoint;
    if (host.isMobile !== nextMobile) host.isMobile = nextMobile;
  }
  if (changed.has("isMobile") && host.isMobile) {
    host._closeDesktopMenus();
  }
  if (
    !host.isMobile &&
    host.barEl &&
    (changed.has("items") || changed.has("overflowThreshold")) &&
    !host._isMeasuring
  ) {
    requestAnimationFrame(() => measureNavbarOverflow(host));
  }
}

export function navbarOnUpdated(host: NavbarLifecycleHost, changed: PropertyValues): void {
  if (host._ready && changed.has("topMenuOpen")) {
    applyNavbarTopPopover(
      host._overlayHost,
      host._topPopover,
      host._nestedPopover,
      Boolean(changed.get("topMenuOpen")),
      host.topMenuOpen,
    );
  }
  if (host._ready && changed.has("nestedMenuOpen")) {
    applyNavbarNestedPopover(
      host._overlayHost,
      host._nestedPopover,
      Boolean(changed.get("nestedMenuOpen")),
      host.nestedMenuOpen,
    );
  }
  if (host._ready && host.topMenuOpen && changed.has("activePath")) {
    host._topPopover.refreshTargets();
  }
  if (host._ready && host.nestedMenuOpen && changed.has("activePath")) {
    host._nestedPopover.refreshTargets();
  }
  if (changed.has("topMenuOpen") || changed.has("nestedMenuOpen")) {
    syncNavbarDismissStack(host._overlayHost);
  }
  if (changed.has("placement") || changed.has("align")) {
    host._topPopover.refreshTargets();
  }
  if (changed.has("isMobile") && !host.isMobile) {
    navbarEnsureOverflowObserver(host);
  }
  if (changed.has("trackLocation") && (host as unknown as Element).isConnected) {
    // Runtime toggle: read the location after this update (no @state writes in `updated`).
    navbarSyncLocationTracking(host, true);
  }
}

/**
 * Opt-in location sync (`trackLocation`): listens to popstate / hashchange and the
 * (reference-counted) history patch. Off by default so a consumer-controlled
 * `activeRoute` (hash routers, server-set attribute) is never overwritten.
 */
export function navbarSyncLocationTracking(host: NavbarLifecycleHost, defer = false): void {
  if (host.trackLocation) navbarStartLocationTracking(host, defer);
  else navbarStopLocationTracking(host);
}

function navbarStartLocationTracking(host: NavbarLifecycleHost, defer: boolean): void {
  if (!isClient() || host._trackingLocation) return;
  host._trackingLocation = true;
  window.addEventListener("popstate", host._onLocationChange);
  window.addEventListener("hashchange", host._onLocationChange);
  window.addEventListener("location-changed", host._onLocationChange);
  acquireNavbarHistoryPatch();
  if (defer) queueMicrotask(() => navbarOnLocationChange(host));
  else navbarOnLocationChange(host);
}

function navbarStopLocationTracking(host: NavbarLifecycleHost): void {
  if (!host._trackingLocation) return;
  host._trackingLocation = false;
  if (isClient()) {
    window.removeEventListener("popstate", host._onLocationChange);
    window.removeEventListener("hashchange", host._onLocationChange);
    window.removeEventListener("location-changed", host._onLocationChange);
  }
  releaseNavbarHistoryPatch();
}

export function navbarSyncResponsive(host: NavbarLifecycleHost): void {
  if (!isClient()) return;
  const next = window.innerWidth <= host.breakpoint;
  const was = host.isMobile;
  if (next === was) {
    if (!next) navbarEnsureOverflowObserver(host);
    return;
  }
  host.isMobile = next;
  host._closeDesktopMenus();
  if (host.isMobile) {
    host._resizeObs?.disconnect();
    host._resizeObs = undefined;
  } else {
    navbarEnsureOverflowObserver(host);
    measureNavbarOverflow(host);
    host.setDrawerOpen(false);
  }
}

function navbarEnsureOverflowObserver(host: NavbarLifecycleHost): void {
  if (host.isMobile || !host.barEl || !canUseResizeObserver()) return;
  if (!host._resizeObs) {
    host._resizeObs = new ResizeObserver(() => {
      if (!host._isMeasuring) measureNavbarOverflow(host);
      else host._measurementRequested = true;
      host.syncIndicator(true);
    });
  }
  host._resizeObs.observe(host.barEl);
}

export function navbarCloseDesktopMenus(host: NavbarLifecycleHost, resetHoverState = true): void {
  clearNavbarHoverTimeouts(host);
  resetNavbarTypeahead(host._menuTypeahead);
  if (host.topMenuOpen) host.topMenuOpen = false;
  if (host.nestedMenuOpen) host.nestedMenuOpen = false;
  if (host.activePath.length > 0) host.activePath = [];
  if (resetHoverState) host.lastTopHadSubmenuOpen = false;
  teardownNavbarDismissOnly(host._overlayHost);
}

export function navbarOnLocationChange(host: NavbarLifecycleHost): void {
  if (!isClient() || !host.trackLocation) return;
  const next = window.location.pathname || null;
  if (host.activeRoute === next) return;
  host.activeRoute = next;
}
