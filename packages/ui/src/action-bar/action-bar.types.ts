/** Where the bar sits: at the bottom of its scroll container, of the window, or in the flow. */
export type VuActionBarPlacement = "sticky" | "fixed" | "inline";

/** What asked to clear the selection. */
export type VuActionBarClearReason = "button" | "escape";

/** `vu-clear` payload; the owner of the selection clears it and sets `count` to 0. */
export type VuActionBarClearDetail = { reason: VuActionBarClearReason };
