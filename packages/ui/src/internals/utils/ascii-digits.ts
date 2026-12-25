/** Code point of zero in Arabic-Indic, Persian / Urdu, Devanagari, Bengali and full-width digits. */
const ZEROS = [0x0660, 0x06f0, 0x0966, 0x09e6, 0xff10];

const FOREIGN_DIGIT = /[\u0660-\u0669\u06f0-\u06f9\u0966-\u096f\u09e6-\u09ef\uff10-\uff19]/g;

/** Rewrites digits of other scripts as `0` to `9`; the length stays the same. */
export function toAsciiDigits(text: string): string {
  return text.replace(FOREIGN_DIGIT, (char) => {
    const code = char.charCodeAt(0);
    return String(code - ZEROS.find((zero) => code >= zero && code < zero + 10)!);
  });
}
