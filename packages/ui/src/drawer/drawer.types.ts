/** Padding scale for header, body, and footer regions together. */
export type VuDrawerSize = "sm" | "md" | "lg";

/** Edge the panel slides in from. `bottom` is a sheet (grabber, drag-to-dismiss). */
export type VuDrawerSide = "left" | "right" | "bottom";

/** Who initiated close — parent sets `open` false when not prevented. */
export type VuDrawerCloseReason = "backdrop" | "escape" | "close-button" | "drag";

/** Payload for cancelable `vu-close` — parent sets `open` false when not prevented. */
export type VuDrawerCloseDetail = {
  reason: VuDrawerCloseReason;
};

/**
 * Height a bottom sheet can rest at: a fraction of the window (`0.5`), a number of pixels above 1,
 * or a CSS length (`"320px"`, `"20rem"`, `"40%"` of the window).
 */
export type VuDrawerSnapPoint = number | string;

/** Payload for `vu-snap-change`. */
export type VuDrawerSnapChangeDetail = {
  index: number;
  snapPoint: VuDrawerSnapPoint;
};
