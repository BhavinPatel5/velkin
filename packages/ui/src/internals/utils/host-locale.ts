import { getLocale, sourceLocale } from "./localize.js";

const language = (tag: string): string => tag.split("-")[0]!.toLowerCase();

/**
 * Language for the numbers and dates of `host`: the closest `lang` inside the page, then the locale
 * set on `vu-theme-provider`, then the `lang` of the page. The default locale counts as not set, and
 * a page in the same language wins, because it can name a region (`de-CH`).
 */
export function hostLocale(host: Element): string | undefined {
  const root = typeof document === "undefined" ? null : document.documentElement;
  // SSR element shims have no tree to walk.
  const near = typeof host.closest === "function" ? host.closest("[lang]") : null;
  const own = near === root ? "" : near?.getAttribute("lang");
  if (own) return own;
  const page = root?.lang ?? "";
  const chosen = getLocale();
  if (chosen === sourceLocale || language(chosen) === language(page)) return page || undefined;
  return chosen;
}
