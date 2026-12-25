import type {
  CloseReason,
  PopoverAlign,
  PopoverControllerOptions,
  PopoverSide,
} from "../../internals/controllers/popover-controller.js";
import { OVERLAY_PRESET_DEFAULTS } from "../../internals/controllers/popover-presets.js";
import type { VuColorPickerAlign, VuColorPickerPlacement } from "../color-picker.types.js";

const VIEWPORT_PAD = 8;

/** Host surface for swatch-trigger popover wiring. */
export type ColorPickerPopoverHost = {
  readonly placement: VuColorPickerPlacement;
  readonly align: VuColorPickerAlign;
  readonly open: boolean;
  readonly _triggerEl: HTMLButtonElement | null;
  readonly _popoverEl: HTMLElement | null;
  onPopoverOpenChange(open: boolean, meta: { reason: CloseReason }): void;
};

/** Unknown values fall back to the defaults (`bottom` / `start`). */
function toSide(placement: VuColorPickerPlacement): PopoverSide {
  return placement === "top" ? "top" : "bottom";
}

function toAlign(align: VuColorPickerAlign): PopoverAlign {
  return align === "end" ? "end" : "start";
}

/** PopoverController defaults for the swatch-trigger picker panel. */
export function colorPickerPopoverOptions(host: ColorPickerPopoverHost): PopoverControllerOptions {
  return {
    getAnchor: () => host._triggerEl,
    getPopover: () => host._popoverEl,
    cssVarLeft: "--color-picker-pop-left",
    cssVarTop: "--color-picker-pop-top",
    getPlacement: () => toSide(host.placement),
    getAlign: () => toAlign(host.align),
    getGap: () => 6,
    getPadding: () => VIEWPORT_PAD,
    getMatchAnchorWidth: () => false,
    getMaxWidthToViewport: () => true,
    getMaxWidthMode: () => "cap",
    getFlip: () => true,
    /* popovers get the springy menu `scale` enter. */
    getPreset: () => OVERLAY_PRESET_DEFAULTS.menu,
    getCloseOnEscape: () => true,
    getEscapeRequiresFocus: () => false,
    getCloseOnOutside: () => true,
    getRestoreFocusOnClose: () => true,
    /* The panel is a non-modal dialog: focus moves into it on open (first control, the colour
       area) so keyboard and screen-reader users land in it; Tab may still leave, Escape returns. */
    dialog: {
      getTrigger: () => host._triggerEl,
      getModal: () => false,
      getTrapFocus: () => false,
      getMoveFocusOnOpen: () => true,
    },
    animateReposition: true,
    onOpenChange: (open: boolean, meta: { reason: CloseReason }) =>
      host.onPopoverOpenChange(open, meta),
  };
}
