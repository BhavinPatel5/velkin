/** Public type aliases for `<vu-number-pad>`. Re-exported from the component file. */

/** `pin` takes digits and shows dots; `amount` takes a decimal number and shows it. */
export type VuNumberPadMode = "pin" | "amount";

/** Key and display scale. */
export type VuNumberPadSize = "sm" | "md" | "lg";

/** Detail of `vu-change`. */
export type VuNumberPadChangeDetail = {
  /** The digits as typed; an amount uses `.` as the decimal separator in every language. */
  value: string;
  /** The amount as a number; `null` while it is empty and always in `pin` mode. */
  number: number | null;
};

/** Detail of `vu-complete`. */
export type VuNumberPadCompleteDetail = { value: string };

/** Payload for `vu-invalid` after a validation run. */
export type VuNumberPadInvalidDetail = { errors: string[] };
