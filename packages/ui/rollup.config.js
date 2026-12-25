import typescript from "@rollup/plugin-typescript";
import json from "@rollup/plugin-json";
import terser from "@rollup/plugin-terser";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export default {
  input: path.join(__dirname, "src", "index.ts"),
  output: {
    dir: "dist",
    format: "esm",
    sourcemap: true,
    preserveModules: true,
    preserveModulesRoot: "src",
    // npm leaves out every "node_modules" folder, so the bundled helpers get another path.
    entryFileNames: ({ name }) => (/(^|\/)tslib\//.test(name) ? "internals/tslib.js" : "[name].js"),
    chunkFileNames: "[name].js",
  },
  plugins: [
    json(),
    typescript({
      tsconfig: "./tsconfig.json",
      declaration: true,
      declarationMap: false,
      rootDir: "src",
      outDir: "dist",
      emitDeclarationOnly: false,
      compilerOptions: {
        noEmitOnError: false,
      },
    }),
    terser(),
  ],
  // Bundled: the decorator helpers are a few lines, and an own copy needs no dependency.
  external: (id) => id !== "tslib" && !id.startsWith(".") && !path.isAbsolute(id),
  onwarn(warning, warn) {
    if (warning.code === "PLUGIN_WARNING" || warning.code === "CIRCULAR_DEPENDENCY") return;
    warn(warning);
  },
};
