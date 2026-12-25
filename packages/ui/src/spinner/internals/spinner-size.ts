import type { VuSpinnerSize } from "../spinner.types.js";

/** Allowed `size` presets; anything else normalizes to `md`. */
export const SPINNER_SIZES: readonly VuSpinnerSize[] = ["sm", "md", "lg"];

/** True when `size` is one of the built-in presets. */
export function isSpinnerSize(size: string): size is VuSpinnerSize {
  return (SPINNER_SIZES as readonly string[]).includes(size);
}
