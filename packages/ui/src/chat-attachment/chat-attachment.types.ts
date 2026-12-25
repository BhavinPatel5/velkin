/** Upload state; empty when the file is uploaded. */
export type VuChatAttachmentStatus = "" | "queued" | "uploading" | "failed";

/** Re-exports shared chat types used by <vu-chat-attachment>. */
export type { VuChatAttachmentRemoveDetail, VuChatSize } from "../internals/ai/chat-types.js";
