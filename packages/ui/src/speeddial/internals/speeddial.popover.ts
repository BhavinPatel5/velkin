import type { PopoverControllerOptions } from "../../internals/controllers/popover-controller.js";
import { OVERLAY_PRESET_DEFAULTS } from "../../internals/controllers/popover-presets.js";
import { readMotionDurationMs } from "../../internals/utils/motion.js";
import { cssVarToPx } from "../../internals/utils/size-resolver.js";
import type { VuSpeeddial } from "../speeddial.js";

/**
 * PopoverController defaults for the FAB action menu cluster. Durations are left to the controller
 * (theme `--vu-duration-normal` enter / `--vu-duration-exit` exit); the rows stagger on top.
 */
export function speeddialPopoverOptions(host: VuSpeeddial): PopoverControllerOptions {
  return {
    getAnchor: () => host.fabAnchorEl,
    getPopover: () => host.actionsPopoverEl,
    cssVarLeft: "--speeddial-menu-left",
    cssVarTop: "--speeddial-menu-top",
    getPlacement: () => host.expand,
    getAlign: () => "center",
    getGap: () => cssVarToPx(host, "--speeddial-offset", 0),
    getPadding: () => cssVarToPx(host, "--vu-space-2", 0),
    getMatchAnchorWidth: () => false,
    getMaxWidthToViewport: () => false,
    getMaxWidthMode: () => "cap",
    getFlip: () => false,
    getPreset: () => OVERLAY_PRESET_DEFAULTS.menu,
    getAnimateReposition: () => false,
    getRepositionMs: () => readMotionDurationMs(host, "fast"),
    getCloseOnEscape: () => host.closeOnEscape,
    getCloseOnOutside: () => host.closeOnOutside,
    escapeRequiresFocus: false,
    getRestoreFocusOnClose: () => true,
    focusOnOpen: () => undefined,
    onOpenChange: (open) => {
      host.onActionsPopoverOpenChange(open);
    },
  };
}
