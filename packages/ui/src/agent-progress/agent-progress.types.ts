/** Run state of an agent plan. */
export type VuAgentProgressStatus =
  "planning" | "running" | "awaiting-input" | "complete" | "stopped" | "error";

/** Surface: a card, or plain (inline in a message). */
export type VuAgentProgressVariant = "card" | "plain";

export type {
  VuAgentProgressSize,
  VuAgentTaskStatus,
} from "../agent-progress-task/agent-progress-task.types.js";
export type { VuChatOpenChangeDetail } from "../internals/ai/chat-types.js";
