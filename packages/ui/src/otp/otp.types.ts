/** Public type aliases for `<vu-otp>`. Re-exported from `otp.ts`. */

/** Discrete cell scale. */
export type VuOtpSize = "sm" | "md" | "lg";

/** Whether the app accepted the code; a wrong one shows through `invalid`. */
export type VuOtpStatus = "idle" | "success";

/** Payload for `vu-change` after a committed value update. */
export type VuOtpChangeDetail = { value: string };

/** Payload for `vu-invalid`. */
export type VuOtpInvalidDetail = { errors: string[] };

/** Payload for `vu-clear` after `reset()`. */
export type VuOtpClearDetail = { value: string };
