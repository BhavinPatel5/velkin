export type { VuTimelineLayout, VuTimelineSize } from "../timeline/timeline.types.js";

/** State of the event; empty draws a plain dot. */
export type VuTimelineItemStatus = "" | "pending" | "active" | "complete" | "error";
