import type {
  PopoverAlign,
  PopoverPlacement,
} from "../internals/controllers/popover-controller.js";

/** Preferred side before collision flip; `auto` picks the best side. */
export type VuHoverCardPlacement = PopoverPlacement;

/** Alignment along the trigger edge. */
export type VuHoverCardAlign = PopoverAlign;

/** `vu-open-change` when `open` toggles. */
export type VuHoverCardOpenChangeDetail = { open: boolean };
