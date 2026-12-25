/** Country names, flags and search for the picker of `<vu-phone-input>`. */
import { phoneCountries, type PhoneCountry } from "./phone-countries.js";

export type CountryOption = PhoneCountry & { name: string; search: string };

const nameCache = new Map<string, Intl.DisplayNames | null>();

/** Country name in `locale`; the ISO code when the runtime does not know it. */
export function countryName(code: string, locale: string): string {
  let names = nameCache.get(locale);
  if (names === undefined) {
    try {
      names = new Intl.DisplayNames([locale], { type: "region" });
    } catch {
      names = null;
    }
    nameCache.set(locale, names);
  }
  return names?.of(code) ?? code;
}

/** Flag emoji of an ISO code (two regional indicator letters). */
export function countryFlag(code: string): string {
  return String.fromCodePoint(...[...code].map((char) => 0x1f1a5 + char.charCodeAt(0)));
}

const fold = (text: string): string => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

const optionCache = new Map<string, CountryOption[]>();

/** Every country with its name in `locale`, in that language's order. */
export function countryOptions(locale: string): CountryOption[] {
  let options = optionCache.get(locale);
  if (!options) {
    const { compare } = new Intl.Collator(locale);
    options = [...phoneCountries().values()]
      .map((country) => {
        const name = countryName(country.code, locale);
        return { ...country, name, search: fold(name) };
      })
      .sort((a, b) => compare(a.name, b.name));
    optionCache.set(locale, options);
  }
  return options;
}

/** Matches the name anywhere, the ISO code, or the start of the calling code; names that start with it lead. */
export function searchCountries(options: CountryOption[], query: string): CountryOption[] {
  const text = fold(query.trim());
  if (!text) return options;
  const digits = /^\+?\d+$/.test(text) ? text.replace("+", "") : "";
  if (digits) return options.filter(({ dial }) => dial.startsWith(digits));
  const rank = ({ search, code }: CountryOption): number =>
    code.toLowerCase() === text ? 0 : search.startsWith(text) ? 1 : search.includes(text) ? 2 : 3;
  return options.filter((option) => rank(option) < 3).sort((a, b) => rank(a) - rank(b));
}
