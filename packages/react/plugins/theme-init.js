import { createElement } from "react";

/** Default `storageKey` of `vu-theme-provider`. */
const DEFAULT_KEY = "vu-theme-preference";

/**
 * Blocking inline script — mirrors `vu-theme-provider` root attrs before first paint.
 * Pass the provider's `storageKey` when it is not the default one. As in the provider, only the
 * default key falls back to `theme`, the key of older versions.
 */
export function createThemeInitScript(storageKey = DEFAULT_KEY) {
  const key = JSON.stringify(storageKey || DEFAULT_KEY).replace(/</g, "\\u003c");
  return `(function(){try{var k=${key},p=localStorage.getItem(k);if(p===null&&k==="${DEFAULT_KEY}")p=localStorage.getItem("theme");if(p!=="light"&&p!=="dark"&&p!=="system")p="system";var m=p;if(p==="system")m=window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";var d=document.documentElement;d.setAttribute("data-theme",m);d.toggleAttribute("data-theme-light",m==="light");d.toggleAttribute("data-theme-dark",m==="dark");d.toggleAttribute("data-glass",true);d.style.colorScheme=m}catch(e){}})();`;
}

/** The script for the default `storageKey`. */
export const themeInitScript = createThemeInitScript();

/** Default SSR `<html>` attrs (script still overrides from localStorage / system). */
export const htmlThemeProps = {
  "data-theme": "light",
  "data-theme-light": "",
  "data-glass": "",
  style: { colorScheme: "light" },
};

/** Put in `<head>` — blocking so first paint matches `VuThemeProvider`. */
export function VuThemeInitScript({ storageKey } = {}) {
  return createElement("script", {
    id: "velkin-theme-init",
    dangerouslySetInnerHTML: { __html: createThemeInitScript(storageKey) },
    suppressHydrationWarning: true,
  });
}
