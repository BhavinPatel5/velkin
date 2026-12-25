/** Public type aliases for `<vu-slider>`. Re-exported from `slider.ts`. */

/** Discrete track scale. */
export type VuSliderSize = "sm" | "md" | "lg";

/** Payload for `vu-change` after a committed or live value update. */
export type VuSliderChangeDetail = { value: number };

/** Payload for `vu-invalid`. */
export type VuSliderInvalidDetail = { errors: string[] };

/** Payload for `vu-clear` after `reset()`. */
export type VuSliderClearDetail = { value: number };
