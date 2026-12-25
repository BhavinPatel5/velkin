/** Numbered bar or compact page picker menu. */
export type VuPaginationLayout = "bar" | "menu";

/** Row density preset. */
export type VuPaginationSize = "sm" | "md" | "lg";

/** Page-item corner shape: `full` capsule or `md` rounded rectangle (same rule as `vu-button`). */
export type VuPaginationRadius = "full" | "md";

/** `vu-change` when `currentPage` changes. */
export type VuPaginationChangeDetail = { currentPage: number };

/** Page token in the bar layout (`ellipsis` is a decorative range marker). */
export type PaginationPageToken = number | "ellipsis";
