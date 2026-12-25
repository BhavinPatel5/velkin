import { configureLocalization, type LocaleModule } from "@lit/localize";
import { allLocales, sourceLocale, targetLocales } from "../../generated/locale-codes.js";

/** Literal `import()` paths, so Vite, Rollup, webpack and plain ESM each load one catalog on demand. */
const localeModules: Record<(typeof targetLocales)[number], () => Promise<LocaleModule>> = {
  de: () => import("../../generated/locales/de.js"),
  es: () => import("../../generated/locales/es.js"),
  fr: () => import("../../generated/locales/fr.js"),
};

const { getLocale, setLocale } = configureLocalization({
  sourceLocale,
  targetLocales,
  loadLocale: (locale) => localeModules[locale as keyof typeof localeModules](),
});

export { allLocales, getLocale, setLocale, sourceLocale, targetLocales };
