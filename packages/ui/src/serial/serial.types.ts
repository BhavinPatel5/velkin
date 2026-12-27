/** Public type aliases for `<vu-serial>`. Re-exported from `serial.ts`. */

/** Discrete cell scale. */
export type VuSerialSize = "sm" | "md" | "lg";

/** Whether the app accepted the key; a wrong one shows through `invalid`. */
export type VuSerialStatus = "idle" | "success";

/** Payload for `vu-change` after a committed value update. */
export type VuSerialChangeDetail = { value: string };

/** Payload for `vu-invalid`. */
export type VuSerialInvalidDetail = { errors: string[] };

/** Payload for `vu-clear` after `reset()`. */
export type VuSerialClearDetail = { value: string };
