/** How a file changed. */
export type VuFileChangeKind = "added" | "modified" | "deleted" | "renamed";

/** Review decision on a file. */
export type VuFileChangeDecision = "pending" | "kept" | "undone";

/** One changed file. */
export type VuFileChange = {
  /** File path (the new path for renames). */
  path: string;
  /** Previous path, for renames. */
  from?: string;
  kind?: VuFileChangeKind;
  added?: number;
  removed?: number;
  decision?: VuFileChangeDecision;
};

/** A set of changes the list can show. */
export type VuFileChangeScope = { value: string; label: string };

/** `vu-open` / `vu-keep` / `vu-undo` detail; `path` is empty for "all files". */
export type VuFileChangeDetail = { path: string };

export type { VuChatSize } from "../internals/ai/chat-types.js";
