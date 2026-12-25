/** Agent task state; `requires-action` waits for the user. */
export type VuAgentTaskStatus =
  "pending" | "active" | "complete" | "error" | "skipped" | "requires-action";

/** Agent plan sizes. */
export type VuAgentProgressSize = "sm" | "md";

/** Internal `vu-agent-task-change` detail (bubbles to the plan for announcements). */
export type VuAgentTaskChangeDetail = { heading: string; status: VuAgentTaskStatus };
