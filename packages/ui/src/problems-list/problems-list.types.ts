/** How serious a problem is. */
export type VuProblemSeverity = "error" | "warning" | "info";

/** One diagnostic. */
export type VuProblem = {
  file: string;
  line: number;
  column?: number;
  message: string;
  severity: VuProblemSeverity;
  /** Tool that reported it, e.g. "ts" or "eslint". */
  source?: string;
  /** Rule or error code. */
  code?: string;
};

/** `vu-open` / `vu-fix` detail. */
export type VuProblemDetail = { problem: VuProblem };
