// @vitest-environment node
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { build, type Rollup } from "vite";
import { afterAll, beforeAll, describe, expect, test } from "vitest";
import { velkinReact } from "../plugins/vite-plugin.js";

let root = "";
beforeAll(() => {
  root = mkdtempSync(join(tmpdir(), "velkin-react-"));
  mkdirSync(join(root, "src"));
});
afterAll(() => rmSync(root, { recursive: true, force: true }));

/** Builds an app of these files and returns its Velkin imports, without React and Velkin inside. */
async function velkinImports(files: Record<string, string>) {
  for (const [name, code] of Object.entries(files)) writeFileSync(join(root, "src", name), code);
  const result = (await build({
    root,
    configFile: false,
    logLevel: "silent",
    esbuild: { jsx: "automatic" },
    plugins: velkinReact(),
    build: {
      write: false,
      minify: false,
      lib: { entry: join(root, "src/App.tsx"), formats: ["es"] },
      rollupOptions: { external: /^(react|@velkin)/ },
    },
  })) as Rollup.RollupOutput[];
  const code = result[0]!.output.map((chunk) => ("code" in chunk ? chunk.code : "")).join("\n");
  const imports = [...code.matchAll(/import \{([^}]*)\} from "(@velkin[^"]*)"/g)];
  return { code, imports: imports.map(([, names, from]) => `${from}: ${names!.trim()}`).sort() };
}

describe("velkinReact()", () => {
  /* The names start the same: replacing `VuRadio` in the text once broke `VuRadioGroup`. */
  test.each([
    ["VuRadio", "radio", "VuRadioGroup", "radio-group"],
    ["VuCheckbox", "checkbox", "VuCheckboxGroup", "checkbox-group"],
    ["VuButton", "button", "VuButtonGroup", "button-group"],
    ["VuChip", "chip", "VuChipGroup", "chip-group"],
  ])("builds %s inside its group, imported or not", async (item, itemPath, group, groupPath) => {
    const use = `export const App = () => <${group}><${item} /><${item} /></${group}>;`;
    const expected = [
      `@velkin/react/${groupPath}: ${group}`,
      `@velkin/react/${itemPath}: ${item}`,
    ].sort();
    expect((await velkinImports({ "App.tsx": use })).imports).toEqual(expected);
    const byHand = `import { ${item} } from "@velkin/react/${itemPath}";
      import { ${group} } from "@velkin/react/${groupPath}";\n${use}`;
    expect((await velkinImports({ "App.tsx": byHand })).imports).toEqual(expected);
  });

  test("leaves the components of the app alone", async () => {
    const { code, imports } = await velkinImports({
      "Later.tsx": "export default function Later() { return <p>later</p>; }",
      "VuCard.tsx": "export const VuCard = () => <p>own card</p>;",
      "App.tsx": `import { lazy } from "react";
        import { VuCard } from "./VuCard";
        const VuBadge = () => <p>own badge</p>;
        const Later = lazy(() => import("./Later"));
        export const App = () => <><Later /><VuCard /><VuBadge /></>;`,
    });
    expect(imports).toEqual([]);
    expect(code).toContain("own card");
    expect(code).toMatch(/import\(["'`]\.\/Later/);
  });

  test("writes types that name the entry of each component", async () => {
    await velkinImports({ "App.tsx": "export const App = () => null;" });
    const types = readFileSync(join(root, "components.d.ts"), "utf8");
    expect(types).toContain(
      'const VuRadioGroup: (typeof import("@velkin/react/radio-group"))["VuRadioGroup"];',
    );
  });
});
