/** Public type aliases for `<vu-phone-input>`. Re-exported from the component file. */

/** Field scale; mirrors `vu-input`. */
export type VuPhoneInputSize = "sm" | "md" | "lg";

/** Detail of `vu-input` (every edit) and `vu-change` (a committed edit or another country). */
export type VuPhoneInputChangeDetail = {
  /** The number in E.164, for example `+447911123456`; also while it is unfinished. Empty without digits. */
  value: string;
  /** ISO 3166-1 alpha-2 code. */
  country: string;
  /** Whether the number is complete: a plausible length, or what the adapter says. */
  valid: boolean;
};

/**
 * Plugs in a phone library. Every function is optional; the built-in table fills in for the others.
 */
export type VuPhoneInputAdapter = {
  /** Groups the national digits typed so far. Must keep the digits and their order. */
  format?: (digits: string, country: string) => string;
  /** Reads a national or international (`+…`) number; `national` has no trunk prefix. `null` when it cannot. */
  parse?: (text: string, country: string) => { country?: string; national: string } | null;
  /** Whether an E.164 number is valid. */
  validate?: (value: string, country: string) => boolean;
};

/** Payload for `vu-invalid` after a validation run. */
export type VuPhoneInputInvalidDetail = { errors: string[] };
