/** Pure number handling of `<vu-phone-input>`: which country, how it is grouped, what E.164 is. */
import { toAsciiDigits } from "../../internals/utils/ascii-digits.js";
import { countriesOfDial, leadingDial, type PhoneCountry } from "./phone-countries.js";

export const onlyDigits = (text: string): string => text.replace(/\D/g, "");

/** National digits without the trunk prefix, the part that follows the calling code. */
export function significantDigits(country: PhoneCountry, digits: string): string {
  const { trunk, max } = country;
  if (!trunk || !digits.startsWith(trunk)) return digits;
  /* No number starts with 0 (or 1 in North America) after its prefix. An 8 can be part of the number
     (8 800 … in Russia), so it only counts as the prefix when the number is one digit too long. */
  const ambiguous = trunk === "8" && digits.length <= max;
  return ambiguous ? digits : digits.slice(trunk.length);
}

function applyMask(mask: string, digits: string): string {
  let out = "";
  let used = 0;
  for (const char of mask) {
    if (used >= digits.length) return out;
    out += char === "#" ? digits[used++] : char;
  }
  /* More digits than the pattern has room for are shown, not lost. */
  return out + digits.slice(used);
}

/** Groups national digits as far as they are typed; never ends in a separator. */
export function formatNational(country: PhoneCountry, digits: string): string {
  const rest = significantDigits(country, digits);
  const prefix = digits.slice(0, digits.length - rest.length);
  if (!rest) return prefix;
  const fitting = country.patterns.filter(({ lead }) => rest.startsWith(lead));
  const pattern = fitting.find(({ room }) => room >= rest.length) ?? fitting.at(-1);
  const body = pattern ? applyMask(pattern.mask, rest) : rest;
  return prefix.length > 1 || prefix === "1" || prefix === "8"
    ? `${prefix} ${body}`
    : prefix + body;
}

/** Plausible length for the country. It does not prove that the number exists. */
export function isPossibleNumber(country: PhoneCountry, national: string): boolean {
  return national.length >= country.min && national.length <= country.max;
}

export type ResolvedNumber = { country: PhoneCountry; national: string };

/**
 * Splits the digits of an international number. Countries that share a calling code are told apart by
 * the first national digits, then by `preferred`, then the main one wins. `null` while the calling code
 * is incomplete, unknown or not allowed.
 */
export function resolveInternational(
  digits: string,
  preferred: string,
  allowed?: (code: string) => boolean,
): ResolvedNumber | null {
  const dial = leadingDial(digits);
  if (!dial) return null;
  const national = digits.slice(dial.length);
  const all = countriesOfDial(dial);
  const options = allowed ? all.filter(({ code }) => allowed(code)) : all;
  if (!options.length) return null;
  const byLead = options.find(({ leads }) => leads.some((lead) => national.startsWith(lead)));
  const current = options.find(({ code }) => code === preferred);
  /* The +1 area codes above are complete: a number that has another one is not from there. */
  const ruledOut = dial === "1" && !!current?.leads.length && national.length >= 3;
  const country = byLead ?? (current && !ruledOut ? current : options[0]!);
  return { country, national: significantDigits(country, national) };
}

export type PhoneEdit = {
  /** Text of the input after the browser applied the edit. */
  text: string;
  caret: number;
  inputType?: string;
  /** Text before the edit. */
  previous: string;
};

export type PhoneEditResult = {
  international: boolean;
  digits: string;
  /** How many of `digits` are before the caret. */
  before: number;
};

/** Reads an edited input: digits of any script, `+` (or a pasted `00`), without `(0)` and extensions. */
export function readPhoneEdit(edit: PhoneEdit): PhoneEditResult {
  const raw = toAsciiDigits(edit.text);
  /* Typed letters are only dropped; a whole number (pasted, dropped, autofilled) is also tidied. */
  const whole = !edit.inputType || /^insert(?:From|Replacement)/.test(edit.inputType);
  let text = raw;
  if (whole) {
    text = text
      .replace(/^\s*tel:/i, "")
      /* "555 0100 ext. 12", "555 0100;ext=12", "555 0100 #12" */
      .replace(/(\d)[^\da-z;#,]*[a-z;#,].*$/i, "$1")
      .replace(/^\s*00(?=[1-9])/, "+");
  }
  const international = /^[^\d]*\+/.test(text);
  if (international) text = text.replace(/\(0\)/, "");
  let digits = onlyDigits(text);
  let before =
    edit.caret < raw.length && digits === onlyDigits(raw)
      ? onlyDigits(raw.slice(0, edit.caret)).length
      : digits.length;

  /* Deleting a separator should delete the digit next to it, or the key would seem to do nothing. */
  const unchanged =
    edit.text.length < edit.previous.length &&
    digits === onlyDigits(edit.previous) &&
    international === edit.previous.startsWith("+");
  if (unchanged && edit.inputType === "deleteContentBackward" && before > 0) {
    digits = digits.slice(0, before - 1) + digits.slice(before);
    before--;
  } else if (unchanged && edit.inputType === "deleteContentForward") {
    digits = digits.slice(0, before) + digits.slice(before + 1);
  }
  return { international, digits, before };
}

/** Caret position in `text` right after its first `count` digits. */
export function caretAfterDigits(text: string, count: number): number {
  if (count <= 0) return text.startsWith("+") ? 1 : 0;
  let seen = 0;
  for (let i = 0; i < text.length; i++) {
    if (/\d/.test(text[i]!) && ++seen === count) return i + 1;
  }
  return text.length;
}
