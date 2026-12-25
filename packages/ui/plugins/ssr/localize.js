import { configureLocalization } from "@lit/localize";
import { allLocales, sourceLocale, targetLocales } from "../../dist/generated/locale-codes.js";

/**
 * Stand-in for dist `lit-localize-runtime`, which `defineVelkin` aliases to this file. It must not
 * import that module: under the alias it would import itself.
 */
const localeModules = {
  de: () => import("../../dist/generated/locales/de.js"),
  es: () => import("../../dist/generated/locales/es.js"),
  fr: () => import("../../dist/generated/locales/fr.js"),
};

const { getLocale, setLocale } = configureLocalization({
  sourceLocale,
  targetLocales,
  loadLocale: (locale) => localeModules[locale](),
});

export { allLocales, getLocale, setLocale, sourceLocale, targetLocales };
