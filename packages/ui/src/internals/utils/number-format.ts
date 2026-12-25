import { devWarnOnce } from "./dev-warn.js";

const MAX_FRACTION_DIGITS = 20;
const cache = new Map<string, Intl.NumberFormat>();

/** `Intl.NumberFormat` for `locale` and `options`, reused between calls. Throws like the constructor. */
function cachedFormat(locale: string, options: Intl.NumberFormatOptions): Intl.NumberFormat {
  const key = `${locale}|${JSON.stringify(options)}`;
  let format = cache.get(key);
  if (!format) {
    format = new Intl.NumberFormat(locale, options);
    if (cache.size >= 200) cache.clear();
    cache.set(key, format);
  }
  return format;
}

const digits = (n: number | undefined): number | undefined =>
  n == null || !Number.isFinite(n)
    ? undefined
    : Math.min(MAX_FRACTION_DIGITS, Math.max(0, Math.round(n)));

/** `locale` when the runtime accepts it, else `fallback`. */
function validLocale(locale: string, fallback: string): string {
  try {
    return Intl.getCanonicalLocales(locale)[0] ?? fallback;
  } catch {
    devWarnOnce(`number-locale:${locale}`, "number-format", `Invalid locale "${locale}".`);
    return fallback;
  }
}

/**
 * Formats a finite number and never throws: digit limits are clamped, an unknown locale uses
 * `fallbackLocale`, and a currency or unit that Intl rejects is written after a plain number.
 */
export function formatNumberSafely(
  value: number,
  locale: string,
  options: Intl.NumberFormatOptions,
  fallbackLocale = "en",
): string {
  const lang = validLocale(locale, fallbackLocale);
  const min = digits(options.minimumFractionDigits);
  let max = digits(options.maximumFractionDigits);
  if (min !== undefined && max !== undefined) max = Math.max(min, max);
  const safe = { ...options, minimumFractionDigits: min, maximumFractionDigits: max };
  try {
    return cachedFormat(lang, safe).format(value);
  } catch {
    const { style, currency, unit, ...plain } = safe;
    const code = (style === "currency" ? currency : style === "unit" ? unit : "")?.trim() ?? "";
    devWarnOnce(
      `number-style:${style}:${code}`,
      "number-format",
      `Intl does not accept the ${style} "${code}"; showing a plain number.`,
    );
    const text = cachedFormat(lang, plain).format(value);
    return code ? `${text}\u00a0${code}` : text;
  }
}
