/** Command state; `requires-action` waits for the user to allow it. */
export type VuTerminalStatus = "pending" | "running" | "requires-action" | "complete" | "error";

/** `vu-approve` / `vu-reject` / `vu-stop` detail; `scope` is `"always"` when the user chose Always allow. */
export type VuTerminalCommandDetail = { command: string; scope?: VuChatApprovalScope };

import type { VuChatApprovalScope } from "../internals/ai/chat-types.js";

export type { VuChatApprovalScope, VuChatSize } from "../internals/ai/chat-types.js";
