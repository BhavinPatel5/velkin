import type { VuStepMark } from "./step-mark.js";

/** What an agent session is doing. */
export type VuSessionState =
  "idle" | "thinking" | "running" | "waiting" | "complete" | "stopped" | "error";

/** Step mark for each session state. */
export const SESSION_MARK: Record<VuSessionState, VuStepMark> = {
  idle: "pending",
  thinking: "active",
  running: "active",
  waiting: "requires-action",
  complete: "complete",
  stopped: "interrupted",
  error: "error",
};

/** The session is still working or waiting for the user. */
export const isSessionActive = (s: VuSessionState) =>
  s === "thinking" || s === "running" || s === "waiting";
