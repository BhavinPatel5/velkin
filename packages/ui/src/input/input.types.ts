import type { VuFormValidation } from "../internals/form/form-control-base.js";

/** Field chrome scale (Role E); mirrors `vu-counter`. */
export type VuInputSize = "sm" | "md" | "lg";

/** Supported control modes; native `type` when not `textarea` or `file`. */
export type VuInputType = string;

/** Whether the app accepted the value; a wrong one shows through `invalid`. */
export type VuInputStatus = "idle" | "success";

export type VuInputValue = string | number | null;

/** Same signature as FormControlBase validations. */
export type VuInputValidation = VuFormValidation;

/** `vu-change` when the value updates. */
export type VuInputChangeDetail = {
  value: string | number;
  previous: string | number;
};

/** `vu-clear` after the field is cleared. */
export type VuInputClearDetail = { value: string | number };

/** `vu-invalid` when validation messages are recomputed. */
export type VuInputInvalidDetail = { errors: string[] };

/** `vu-file` after the user selects files (`type="file"`). */
export type VuInputFileDetail = {
  files: File[];
  fileName: string;
  totalSize: number;
  fileCount: number;
};
