import type {
  CloseReason,
  PopoverControllerOptions,
  PopoverSide,
} from "../../internals/controllers/popover-controller.js";
import {
  OVERLAY_PRESET_DEFAULTS,
  POPOVER_PRESET_REGISTRY,
} from "../../internals/controllers/popover-presets.js";
import { readMotionDurationMs, resolvePopoverDurationMs } from "../../internals/utils/motion.js";
import { resolveIsRtl } from "../../internals/utils/dir.js";
import type { VuDrawerSide } from "../drawer.types.js";

/** Drawer panels use the library sheet role (full-travel edge slide, no bounce). */
export const DRAWER_PRESET = OVERLAY_PRESET_DEFAULTS.sheet;

/**
 * Lifecycle timer (ms) matching the sheet preset as PopoverController plays it: theme-scaled
 * (`--vu-duration-normal` enter, `--vu-duration-exit` exit) and 0 under reduced motion.
 */
export function drawerMotionMs(scope: Element | null, phase: "open" | "close"): number {
  const defaults = POPOVER_PRESET_REGISTRY[DRAWER_PRESET].defaults;
  return resolvePopoverDurationMs(
    scope,
    phase,
    phase === "open" ? defaults.enterDuration : defaults.exitDuration,
  );
}

/** Host surface for drawer Popover API wiring. */
export type DrawerPopoverHost = {
  readonly side: VuDrawerSide;
  readonly panelElement?: HTMLElement | null;
  readonly edgeAnchorElement?: HTMLElement | null;
  onPopoverOpenChange(open: boolean, meta: { reason: CloseReason }): void;
};

/**
 * `side` is logical (`left` = inline-start, `right` = inline-end), matching the CSS dock. The
 * panel sits on the far side of the edge anchor, so in RTL the physical placement mirrors and the
 * sheet slides in from the edge it docks to.
 */
export function drawerSideToPlacement(side: VuDrawerSide, rtl: boolean): PopoverSide {
  /* Bottom sheet: the panel sits above its bottom-edge anchor and slides up from below. */
  if (side === "bottom") return "top";
  const atInlineStart = side === "left";
  const atPhysicalLeft = atInlineStart !== rtl;
  return atPhysicalLeft ? "right" : "left";
}

/** PopoverController defaults for the sliding panel (`popover="manual"`). */
export function drawerPopoverOptions(host: DrawerPopoverHost): PopoverControllerOptions {
  return {
    getAnchor: () => host.edgeAnchorElement ?? null,
    getPopover: () => host.panelElement ?? null,
    getPlacement: () =>
      drawerSideToPlacement(host.side, resolveIsRtl(host.edgeAnchorElement ?? null)),
    /* Bottom sheets are centred over the viewport-wide anchor; side drawers dock to their edge. */
    getAlign: () => (host.side === "bottom" ? "center" : "start"),
    getGap: () => 0,
    getPadding: () => 0,
    getMatchAnchorWidth: () => false,
    getMaxWidthToViewport: () => false,
    getFlip: () => false,
    getPreset: () => DRAWER_PRESET,
    getRepositionMs: () => readMotionDurationMs(host.panelElement ?? null, "fast"),
    closeOnEscape: false,
    closeOnOutside: false,
    restoreFocusOnClose: false,
    escapeRequiresFocus: false,
    animateReposition: false,
    cssVarLeft: "--drawer-panel-left",
    cssVarTop: "--drawer-panel-top",
    sideAttr: "data-side",
    /* Focus trap in onOpenChange owns initial focus — do not re-focus the sheet after animation. */
    focusOnOpen: () => undefined,
    onOpenChange: (open: boolean, meta: { reason: CloseReason }) =>
      host.onPopoverOpenChange(open, meta),
  };
}
