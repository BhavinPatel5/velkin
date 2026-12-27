/** Public type aliases for `<vu-spinner>`. Re-exported from `spinner.ts`. */

/** Size preset on the shared indicator scale. For a custom glyph size set `--spinner-size`. */
export type VuSpinnerSize = "sm" | "md" | "lg";

/** How the work ended; empty while it is still running. */
export type VuSpinnerResult = "" | "success" | "error";
