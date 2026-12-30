// @vitest-environment node
import { mkdtempSync, realpathSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { ResolverFactory, CachedInputFileSystem } from "enhanced-resolve";
import fs from "node:fs";
import { afterAll, describe, expect, it } from "vitest";
import { defineVelkin } from "../plugins/next.js";

const ui = realpathSync(path.resolve(import.meta.dirname, "../../core"));
/** An app without node_modules of its own, as in a hoisted monorepo or under pnpm. */
const app = realpathSync(mkdtempSync(path.join(tmpdir(), "velkin-next-")));
afterAll(() => rmSync(app, { recursive: true, force: true }));

type WebpackConfig = {
  resolve: { alias: unknown };
  module: { rules: Array<{ test: RegExp; options: { imports: string[] } }> };
  plugins: Array<{ name: string }>;
};

function configure(alias: unknown, isServer = false): WebpackConfig {
  const config = { resolve: { alias }, module: { rules: [] }, plugins: [] };
  const { webpack } = defineVelkin({}, { root: app });
  return webpack!(config, { isServer } as never) as WebpackConfig;
}

describe.each([
  ["object", {}],
  ["list", [{ name: "keep", alias: "/keep" }]],
])("aliases as %s", (_label, alias) => {
  const resolver = ResolverFactory.createResolver({
    fileSystem: new CachedInputFileSystem(fs, 4000),
    alias: configure(alias).resolve.alias as never,
    conditionNames: ["import"],
    useSyncFileSystemCalls: true,
  });

  it.each([
    ["@velkin/ui/ssr", "register.js"],
    ["@velkin/ui/ssr/hydrate", "hydrate.js"],
    ["@velkin/ui/ssr/localize", "localize.js"],
  ])("%s resolves to %s", (request, file) => {
    expect(resolver.resolveSync({}, app, request)).toBe(path.join(ui, "plugins/ssr", file));
  });
});

/* Without it a page with Lit in its layout showed every component twice. */
it("lets LitElement take over server HTML, whichever file loads it first", () => {
  const importsOf = (file: string, isServer: boolean) =>
    configure({}, isServer)
      .module.rules.filter((rule) => rule.test.test(file))
      .flatMap((rule) => rule.options.imports);
  for (const file of ["lit-element.js", "development/lit-element.js"]) {
    const [support, ...rest] = importsOf(`/site/node_modules/lit-element/${file}`, false);
    expect(rest).toEqual([]);
    /* `next dev` loads the development build of Lit, which the production support breaks. */
    expect(/[\\/]development[\\/]/.test(support!)).toBe(file.startsWith("development/"));
    expect(fs.readFileSync(support!, "utf8")).toContain("litElementHydrateSupport");
    expect(importsOf(`/site/node_modules/lit-element/${file}`, true)).toEqual([]);
  }
  expect(importsOf("/site/node_modules/lit-element/decorators.js", false)).toEqual([]);
});

it("gives each side its own server rendering support, both from this package", () => {
  for (const isServer of [true, false]) {
    const rule = configure({}, isServer).module.rules.find(({ test }) =>
      test.test("/app/page.tsx"),
    );
    const enable = rule!.options.imports.at(-1)!;
    expect(enable.startsWith(realpathSync(path.resolve(import.meta.dirname, "..")))).toBe(true);
    expect(path.basename(enable)).toBe(isServer ? "enable-lit-ssr.js" : "ssr-enable.js");
  }
});

/* It needs parse5 7, which has a known security problem and no fixed release. */
it("does not install Lit's server rendering in apps", () => {
  const file = path.resolve(import.meta.dirname, "../package.json");
  const { dependencies } = JSON.parse(fs.readFileSync(file, "utf8"));
  expect(Object.keys(dependencies)).not.toContain("@lit-labs/ssr-react");
  expect(Object.keys(dependencies)).not.toContain("@lit-labs/ssr");
});

it("adds both client plugins", () => {
  expect(configure({}).plugins.map((plugin) => plugin.name)).toEqual(["velkin", "velkin-react"]);
});
