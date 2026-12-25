export type VuRatingSize = "sm" | "md" | "lg";

/** Intent colour of the filled icons. */
export type VuRatingColor = "default" | "primary" | "success" | "warning" | "danger";

/** Emitted when the user picks a rating. */
export type VuRatingChangeDetail = {
  value: number;
};

/** Payload for `vu-invalid` after a validation run. */
export type VuRatingValidationErrorDetail = {
  errors: string[];
};
