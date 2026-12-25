import type {
  PopoverAlign,
  PopoverPlacement,
} from "../internals/controllers/popover-controller.js";

/** Preferred tooltip side before collision flip; `auto` picks the best side. */
export type VuTooltipPlacement = PopoverPlacement;

/** Alignment along the trigger edge. */
export type VuTooltipAlign = PopoverAlign;

/** How the tooltip opens relative to the trigger. */
export type VuTooltipTrigger = "hover" | "click" | "both";

/** Bubble padding and type scale. */
export type VuTooltipSize = "sm" | "md" | "lg";

/** `vu-open-change` when `open` toggles (controlled / v-model:open). */
export type VuTooltipOpenChangeDetail = { open: boolean };
