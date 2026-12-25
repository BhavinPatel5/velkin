import type { VuChatReactionChangeDetail } from "../internals/ai/chat-types.js";

export type { VuChatSize } from "../internals/ai/chat-types.js";

/** `vu-change`: the reaction's value, and whether the user has it on now. */
export type VuChatReactionToggleDetail = VuChatReactionChangeDetail & { selected: boolean };
