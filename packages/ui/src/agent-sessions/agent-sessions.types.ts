import type { VuSessionState } from "../internals/ai/session-mark.js";

/** One agent session. */
export type VuAgentSession = {
  id: string;
  title: string;
  status: VuSessionState;
  /** Where it runs or what it touches, e.g. a branch name. */
  detail?: string;
  /** Start time (ms since epoch). */
  startedAt?: number;
  /** End time (ms since epoch) for finished sessions; the elapsed time stops there. */
  endedAt?: number;
  /** Lines added and removed so far. */
  added?: number;
  removed?: number;
};

/** `vu-select` / `vu-stop` detail. */
export type VuAgentSessionDetail = { id: string };

export type { VuSessionState } from "../internals/ai/session-mark.js";
