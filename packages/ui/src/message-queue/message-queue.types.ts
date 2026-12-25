/** One queued message. */
export type VuQueuedMessage = { id: string; text: string };

/** `vu-send-now` / `vu-remove` detail. */
export type VuQueueItemDetail = { id: string };

/** `vu-edit` detail. */
export type VuQueueEditDetail = { id: string; text: string };
