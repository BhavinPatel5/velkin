import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { defineConfig } from "tsup";

const plugins = ["vite-plugin", "webpack-plugin", "rollup-plugin"];
/* Otherwise the type build reads its own last output instead of the source. */
for (const name of plugins) rmSync(`plugins/${name}.d.ts`, { force: true });

/** Everything that is inside `dist/ssr/enable-lit-ssr.js`. */
const bundled = ["@lit-labs/ssr", "@lit-labs/ssr-react", "@parse5/tools", "entities", "parse5"];
const require = createRequire(import.meta.url);

function writeLicenses(): void {
  const texts = bundled.map((name) => {
    /* `@lit-labs/ssr-react` ships without the text; it has the licence of `@lit-labs/ssr`. */
    const from = name === "@lit-labs/ssr-react" ? "@lit-labs/ssr" : name;
    /* parse5 brings a newer `entities` than the one other tools use. */
    const resolver = from === "entities" ? createRequire(require.resolve("parse5")) : require;
    const entry = resolver.resolve(from).replaceAll("\\", "/");
    const folder = entry.slice(0, entry.lastIndexOf(`/node_modules/${from}/`));
    const text = readFileSync(`${folder}/node_modules/${from}/LICENSE`, "utf8").trim();
    return `${name}\n\n${text}`;
  });
  mkdirSync("dist/ssr", { recursive: true });
  writeFileSync(
    "dist/ssr/THIRD-PARTY-LICENSES.txt",
    `${texts.join(`\n\n${"-".repeat(72)}\n\n`)}\n`,
  );
}

export default defineConfig([
  {
    entry: plugins.map((name) => `plugins/${name}.ts`),
    format: ["esm"],
    outDir: "plugins",
    /* tsup sets `baseUrl`, which TypeScript 6 only accepts with this option. */
    dts: { compilerOptions: { ignoreDeprecations: "6.0" } },
    sourcemap: false,
    platform: "node",
    target: "node18",
    splitting: false,
    tsconfig: "tsconfig.plugins.json",
    external: ["vite", "webpack", "rollup", "../auto-import.js", "./license-shared.js"],
  },
  /*
   * Lit's server rendering for React asks for parse5 7, which has a known security problem and no
   * fixed release. An app cannot be made to install version 8 instead, so ours comes built in.
   */
  {
    entry: ["plugins/enable-lit-ssr.ts"],
    format: ["esm"],
    outDir: "dist/ssr",
    dts: false,
    sourcemap: false,
    platform: "node",
    target: "node18",
    splitting: false,
    /* Not the names: the code looks at `createElement.name` to patch React only once. */
    minifyWhitespace: true,
    noExternal: bundled,
    external: [/^react($|\/)/, /^lit($|\/)/],
    esbuildOptions(options) {
      options.alias = {
        parse5: require.resolve("parse5"),
        "@parse5/tools": require.resolve("@parse5/tools"),
      };
    },
    onSuccess: async () => writeLicenses(),
  },
]);
