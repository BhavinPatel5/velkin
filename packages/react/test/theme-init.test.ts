import { readFileSync } from "node:fs";
import path from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { THEME_KEY } from "../../../src/components/theme-provider/internals/theme-core.js";
import {
  VuThemeInitScript,
  createThemeInitScript,
  themeInitScript,
} from "../plugins/theme-init.js";

/** The inline script of a starter app's index.html. */
function templateScript(name: string): string {
  const file = path.resolve(
    import.meta.dirname,
    `../../create-velkin-app/templates/${name}/index.html`,
  );
  return /<script>([\s\S]*?)<\/script>/.exec(readFileSync(file, "utf8"))![1]!;
}

function run(script: string): string | null {
  // eslint-disable-next-line no-new-func
  new Function(script)();
  return document.documentElement.getAttribute("data-theme");
}

afterEach(() => {
  localStorage.clear();
  vi.unstubAllGlobals();
});

describe.each([
  ["package script", themeInitScript],
  ["Vite React starter", templateScript("vite-react")],
  ["Vite Vue starter", templateScript("vite-vue")],
])("%s", (_label, script) => {
  it("uses the preference that the provider saved", () => {
    vi.stubGlobal("matchMedia", () => ({ matches: false }));
    localStorage.setItem(THEME_KEY, "dark");
    localStorage.setItem("theme", "light");
    expect(run(script)).toBe("dark");
  });

  it("falls back to the key of older versions, then to the system", () => {
    vi.stubGlobal("matchMedia", () => ({ matches: true }));
    localStorage.setItem("theme", "light");
    expect(run(script)).toBe("light");
    localStorage.clear();
    expect(run(script)).toBe("dark");
  });
});

it("reads a custom key, and only that one", () => {
  vi.stubGlobal("matchMedia", () => ({ matches: false }));
  localStorage.setItem("theme", "dark");
  expect(run(createThemeInitScript("my-app"))).toBe("light");
  localStorage.setItem("my-app", "dark");
  const { props } = VuThemeInitScript({ storageKey: "my-app" }) as unknown as {
    props: { dangerouslySetInnerHTML: { __html: string } };
  };
  expect(run(props.dangerouslySetInnerHTML.__html)).toBe("dark");
});

it("keeps a key with markup inside the script element", () => {
  expect(createThemeInitScript("</script><b>")).not.toContain("</script>");
});
