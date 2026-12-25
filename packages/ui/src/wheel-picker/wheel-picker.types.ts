export type VuWheelPickerSize = "sm" | "md" | "lg";

export type VuWheelPickerOption = {
  value: string | number;
  /** Shown text; empty shows the value. */
  label?: string;
  disabled?: boolean;
};

/** An option, or just its value when that is also its text. */
export type VuWheelPickerItem = string | number | VuWheelPickerOption;

/** `vu-change`: another option came to rest in the centre. */
export type VuWheelPickerChangeDetail = {
  value: string;
  /** The entry of `options`, as given. */
  option: VuWheelPickerItem;
  index: number;
};

/** Payload for `vu-invalid` after a validation run. */
export type VuWheelPickerValidationErrorDetail = {
  errors: string[];
};
