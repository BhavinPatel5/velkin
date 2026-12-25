/** What the context item is. */
export type VuContextKind =
  "file" | "folder" | "selection" | "symbol" | "url" | "terminal" | "image" | "doc" | "region";

/** Chip density. */
export type VuContextChipSize = "sm" | "md" | "lg";

/** `vu-close` detail. */
export type VuContextChipRemoveDetail = { label: string; kind: VuContextKind };
