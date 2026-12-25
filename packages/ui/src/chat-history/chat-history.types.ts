/** One saved conversation. */
export type VuChatHistoryItem = {
  id: string;
  title: string;
  /** Last change (ms since epoch); drives date groups and the recent sort. */
  updatedAt: number;
  /** Folder or user-made section. */
  folder?: string;
  /** Kept at the top under Pinned. */
  pinned?: boolean;
};

/** How rows are grouped. */
export type VuChatHistoryGroupBy = "date" | "folder";

/** How rows are sorted within a group. */
export type VuChatHistorySort = "recent" | "title";

/** `vu-select` / `vu-delete` detail. */
export type VuChatHistoryItemDetail = { id: string };

/** `vu-view-change` detail. */
export type VuChatHistoryViewDetail = { groupBy: VuChatHistoryGroupBy; sort: VuChatHistorySort };
