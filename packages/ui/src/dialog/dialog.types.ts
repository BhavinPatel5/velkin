/** Padding scale for header, body, and footer. */
export type VuDialogSize = "sm" | "md" | "lg";

/** Who initiated close — parent sets `open` false when not prevented. */
export type VuDialogCloseReason = "backdrop" | "escape" | "close-button";

/** Payload for cancelable `vu-close` — parent sets `open` false when not prevented. */
export type VuDialogCloseDetail = {
  reason: VuDialogCloseReason;
};
