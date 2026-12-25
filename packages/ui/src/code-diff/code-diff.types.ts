/** Unified (one column) or split (original | modified side by side). */
export type VuCodeDiffView = "unified" | "split";

/** Review decision for one hunk. */
export type VuCodeDiffDecision = "pending" | "kept" | "undone";

/** `vu-change` detail: each hunk's decision and the file text those decisions produce. */
export type VuCodeDiffChangeDetail = { decisions: VuCodeDiffDecision[]; text: string };

export type { VuChatSize } from "../internals/ai/chat-types.js";
