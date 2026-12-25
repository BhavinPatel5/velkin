import { rmSync } from "node:fs";
import { defineConfig } from "tsup";

const plugins = ["vite-plugin", "webpack-plugin", "rollup-plugin"];
/* Otherwise the type build reads its own last output instead of the source. */
for (const name of plugins) rmSync(`plugins/${name}.d.ts`, { force: true });

export default defineConfig({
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
});
