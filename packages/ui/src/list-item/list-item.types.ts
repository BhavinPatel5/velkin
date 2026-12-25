/** Row density preset. */
export type VuListitemSize = "sm" | "md" | "lg";

/** Payload for `vu-activate` on `<vu-listitem>`. */
export type VuListitemActivateDetail = {
  item: import("./list-item.js").VuListitem;
};

/** Side of a row whose actions a swipe uncovers. */
export type VuListitemSwipeSide = "start" | "end";

/** Payload for `vu-swipe-change`. */
export type VuListitemSwipeChangeDetail = {
  item: import("./list-item.js").VuListitem;
  /** Side whose actions are showing now; empty when they were hidden. */
  side: VuListitemSwipeSide | "";
};
