/** Public type aliases for `<vu-radio>`. Re-exported from `radio.ts`. */

/** Discrete control scale; mirrors `VuCheckboxSize`. */
export type VuRadioSize = "sm" | "md" | "lg";

/** `plain` control and label, or a selectable `card` around them. */
export type VuRadioVariant = "plain" | "card";

/** Payload for `vu-change`. */
export type VuRadioChangeDetail = {
  checked: boolean;
  value: string | undefined;
};

/** Payload for `vu-invalid`. */
export type VuRadioValidationErrorDetail = { errors: string[] };

/** Payload for `vu-clear` after `reset()`. */
export type VuRadioValueClearedDetail = { value: string; checked: boolean };
