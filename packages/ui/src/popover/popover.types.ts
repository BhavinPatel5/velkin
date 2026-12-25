import type {
  CloseReason,
  MaxWidthMode,
  PopoverAlign,
  PopoverPlacement,
} from "../internals/controllers/popover-controller.js";

export type VuPopoverAnchorScope = "document" | "root";

export type VuPopoverPlacement = PopoverPlacement;

export type VuPopoverAlign = PopoverAlign;

/**
 * Motion role: `menu` plays the menu motion, `sheet` the sheet motion, `none` opens and
 * closes without animation.
 */
export type VuPopoverPreset = "menu" | "sheet" | "none";

export type VuPopoverMaxWidthMode = MaxWidthMode;

export type VuPopoverFlipSide = "top" | "bottom" | "left" | "right";

/** Anchor selector, element, or framework ref object. */
export type VuPopoverAnchor =
  string | HTMLElement | { value?: HTMLElement | null } | null | undefined;

export type VuPopoverOpenChangeDetail = {
  open: boolean;
  reason: CloseReason;
};
