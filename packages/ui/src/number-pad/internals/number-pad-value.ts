/** Entry rules and display text of `<vu-number-pad>`. */
import { toAsciiDigits } from "../../internals/utils/ascii-digits.js";
import type { VuNumberPadMode } from "../number-pad.types.js";

export type PadRules = {
  mode: VuNumberPadMode;
  /** Most digits; `0` is unlimited. */
  maxLength: number;
  /** Decimals of an amount; `0` takes whole numbers. */
  fractionDigits: number;
};

/** `value` with everything the rules do not allow removed. */
export function cleanPadValue(raw: string, rules: PadRules): string {
  let out = "";
  for (const char of toAsciiDigits(String(raw ?? ""))) out = appendKey(out, char, rules);
  return out;
}

/** `value` after one key; unchanged when the key does not fit. */
export function appendKey(value: string, key: string, rules: PadRules): string {
  const amount = rules.mode === "amount";
  if (key === ".") {
    if (!amount || rules.fractionDigits <= 0 || value.includes(".")) return value;
    return `${value || "0"}.`;
  }
  if (!/^\d$/.test(key)) return value;
  const digits = value.replace(".", "").length;
  if (amount) {
    /* A leading zero is only a placeholder: 0 then 5 is 5. */
    if (value === "0") return key;
    const decimals = value.split(".")[1];
    if (decimals !== undefined && decimals.length >= rules.fractionDigits) return value;
  }
  if (rules.maxLength > 0 && digits >= rules.maxLength) return value;
  return value + key;
}

/** `null` while there is no digit. */
export function padNumber(value: string): number | null {
  return value ? Number(value) : null;
}

const latin = (locale: string, options?: Intl.NumberFormatOptions) =>
  new Intl.NumberFormat(locale, { numberingSystem: "latn", ...options });

/** `,` or `.` as the language writes it; the pad keeps Latin digits everywhere, like a phone. */
export function decimalSeparator(locale: string): string {
  return (
    latin(locale)
      .formatToParts(1.1)
      .find((part) => part.type === "decimal")?.value ?? "."
  );
}

/** Amount for reading: grouped like the language does, with the decimals exactly as typed. */
export function formatAmount(value: string, locale: string): string {
  const [whole = "", decimals] = value.split(".");
  const grouped = latin(locale).format(BigInt(whole || "0"));
  return decimals === undefined ? grouped : grouped + decimalSeparator(locale) + decimals;
}
