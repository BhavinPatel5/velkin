import type { ReactiveControllerHost } from "lit";
import { PopoverController } from "../../internals/controllers/popover-controller.js";
import { clearNavbarHoverTimeouts } from "./navbar.hover.js";
import type { NavbarHoverHost } from "./navbar.hover.js";
import { navbarNestedPopoverOptions, navbarTopPopoverOptions } from "./navbar.popover.js";
import type { VuNavbarAlign, VuNavbarPlacement } from "../navbar.types.js";

/** Host surface for desktop popover controller wiring. */
export type NavbarPopoverSetupHost = NavbarHoverHost & {
  readonly placement: VuNavbarPlacement;
  readonly align: VuNavbarAlign;
  activePath: string[];
  topMenuOpen: boolean;
  nestedMenuOpen: boolean;
  lastTopHadSubmenuOpen: boolean;
  _topAnchorEl: HTMLElement | null;
  _nestedAnchorEl: HTMLElement | null;
  _topMenuEl: HTMLElement;
  _nestedMenuEl: HTMLElement;
  _syncingTopPopover: boolean;
  _syncingNestedPopover: boolean;
  _focusTopOnOpen: boolean;
  _focusNestedOnOpen: boolean;
  focusTopMenuRow(index: number): void;
  focusNestedMenuRow(index: number): void;
};

export type NavbarPopoverControllers = {
  top: PopoverController;
  nested: PopoverController;
};

/** Creates top and nested Popover API controllers for desktop menus. */
export function createNavbarPopoverControllers(
  host: NavbarPopoverSetupHost,
): NavbarPopoverControllers {
  const top = new PopoverController(
    host as unknown as ReactiveControllerHost,
    navbarTopPopoverOptions({
      getAnchor: () => host._topAnchorEl,
      getPopover: () => host._topMenuEl,
      cssVarLeft: "--navbar-menu-left",
      cssVarTop: "--navbar-menu-top",
      getPlacement: () => host.placement,
      getAlign: () => host.align,
      // Hover opens must not steal focus (WCAG 3.2.1); only click / keyboard opens set the flag.
      // Not earlier: the panel is hidden while it is measured, and hidden rows ignore `focus()`.
      focusOnOpen: () => {
        if (host._focusTopOnOpen) host.focusTopMenuRow(0);
      },
      onOpenChange: (open) => {
        host._syncingTopPopover = true;
        /* Skip no-op writes — closePopover runs from `updated` and must not re-assign @state. */
        if (host.topMenuOpen !== open) host.topMenuOpen = open;
        host._syncingTopPopover = false;
        if (!open) {
          host._focusTopOnOpen = false;
          host._hoverTopMenu = false;
          clearNavbarHoverTimeouts(host);
          if (!host.nestedMenuOpen) {
            if (host.activePath.length > 0) host.activePath = [];
            host.lastTopHadSubmenuOpen = false;
          }
        }
      },
    }),
  );

  const nested = new PopoverController(
    host as unknown as ReactiveControllerHost,
    navbarNestedPopoverOptions({
      getAnchor: () => host._nestedAnchorEl,
      getPopover: () => host._nestedMenuEl,
      cssVarLeft: "--navbar-submenu-left",
      cssVarTop: "--navbar-submenu-top",
      focusOnOpen: () => {
        if (host._focusNestedOnOpen) host.focusNestedMenuRow(0);
      },
      onOpenChange: (open) => {
        host._syncingNestedPopover = true;
        if (host.nestedMenuOpen !== open) host.nestedMenuOpen = open;
        host._syncingNestedPopover = false;
        if (!open) host._focusNestedOnOpen = false;
        if (!open && host.activePath.length > 1) {
          host.activePath = host.activePath.slice(0, 1);
        }
      },
    }),
  );

  return { top, nested };
}
