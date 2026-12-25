/** Public type aliases for `<vu-color-field>`. Re-exported from the component file. */

import type { HSL, RGB } from "../internals/utils/color-conversion.js";

/** Field scale; mirrors `vu-input`. */
export type VuColorFieldSize = "sm" | "md" | "lg";

/** How the color is written in `value`, the text and the submitted form entry. */
export type VuColorFieldFormat = "hex" | "rgb" | "hsl";

/** The one part of the color the field edits as a number; empty edits the whole color. */
export type VuColorFieldChannel =
  "" | "hue" | "saturation" | "lightness" | "red" | "green" | "blue" | "alpha";

/** Detail of `vu-input` (every valid edit) and `vu-change` (a committed edit). */
export type VuColorFieldChangeDetail = {
  /** The color in the field's `format`; empty when the field was cleared. */
  value: string;
  /** `#rrggbb`, or `#rrggbbaa` when it is translucent; empty when cleared. */
  hex: string;
  /** `null` when cleared. */
  rgb: RGB | null;
  /** `null` when cleared. */
  hsl: HSL | null;
  /** 0 to 1. */
  alpha: number;
};

/** Payload for `vu-invalid` after a validation run. */
export type VuColorFieldInvalidDetail = { errors: string[] };
