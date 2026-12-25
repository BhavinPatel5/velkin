/** Public type aliases for `<vu-checkbox>`. Re-exported from `checkbox.ts`. */

/** Discrete control scale; mirrors `VuButtonSize`. */
export type VuCheckboxSize = "sm" | "md" | "lg";

/** `plain` control and label, or a selectable `card` around them. */
export type VuCheckboxVariant = "plain" | "card";

/** First click from `indeterminate`: native `check` (default) or force `uncheck`. */
export type VuCheckboxIndeterminateClick = "check" | "uncheck";

/** Payload for `vu-change`. */
export type VuCheckboxChangeDetail = {
  checked: boolean;
  value: string | boolean | undefined;
};

/** Payload for `vu-invalid`. */
export type VuCheckboxValidationErrorDetail = { errors: string[] };

/** Payload for `vu-clear` after `reset()`. */
export type VuCheckboxValueClearedDetail = { value: string; checked: boolean };
