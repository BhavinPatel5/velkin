/** `vu-apply` / `vu-insert` detail: the code and where it belongs. */
export type VuCodeActionDetail = { code: string; language: string; filename: string };

/** Re-exports shared chat types used by <vu-code-block>. */
export type { VuChatFeedbackDetail, VuChatSize } from "../internals/ai/chat-types.js";
