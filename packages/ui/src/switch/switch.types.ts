/** Public type aliases for `<vu-switch>`. Re-exported from `switch.ts`. */

/** Discrete control scale; mirrors `VuCheckboxSize`. */
export type VuSwitchSize = "sm" | "md" | "lg";

/** Payload for `vu-change`. */
export type VuSwitchChangeDetail = {
  checked: boolean;
  value: string | boolean | undefined;
};

/** Payload for `vu-invalid`. */
export type VuSwitchValidationErrorDetail = { errors: string[] };

/** Payload for `vu-clear` after `reset()`. */
export type VuSwitchValueClearedDetail = { value: string; checked: boolean };
