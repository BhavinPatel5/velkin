// plugins/vite-plugin.ts
import fs from "fs";
import { createRequire } from "module";
import path from "path";
import { fileURLToPath } from "url";
import { VELKIN_UI_TAG_NAMES, getCoreImportPath } from "../auto-import.js";
var require2 = createRequire(import.meta.url);
var __dirname = path.dirname(fileURLToPath(import.meta.url));
var CORE_DIST = path.resolve(__dirname, "..", "dist");
var VIRTUAL_ID = "\0velkin-ui-core-auto-import";
var VIRTUAL_ID_QUERY = "virtual:velkin-ui-core-auto-import";
var TAG_RE = /<(vu-[a-z][a-z0-9]*(?:-[a-z0-9]+)*)|['"`](vu-[a-z][a-z0-9]*(?:-[a-z0-9]+)*)['"`]/gi;
function extractUsedTagNames(content) {
  const used = /* @__PURE__ */ new Set();
  let m;
  TAG_RE.lastIndex = 0;
  while ((m = TAG_RE.exec(content)) !== null) {
    const tag = (m[1] || m[2] || "").toLowerCase();
    if (VELKIN_UI_TAG_NAMES.has(tag)) used.add(tag);
  }
  return used;
}
function coreAutoImportVitePlugin(options = {}) {
  const packageName = options.packageName ?? "@velkin/ui";
  const entryHtml = options.entryHtml ?? "index.html";
  const entryScript = options.entryScript ?? null;
  const treeShake = options.treeShake !== false;
  let resolvedEntryPath = null;
  let generatedImports = "";
  return {
    name: "velkin-ui-core-auto-import",
    enforce: "pre",
    configResolved(config) {
      const root = config.root || process.cwd();
      const htmlPath = path.resolve(root, entryHtml);
      if (!fs.existsSync(htmlPath)) return;
      const html = fs.readFileSync(htmlPath, "utf-8");
      const used = new Set(extractUsedTagNames(html));
      let scriptPath = null;
      if (entryScript) {
        scriptPath = path.resolve(root, entryScript);
      } else {
        const scriptMatch = html.match(
          /<script[^>]+type\s*=\s*["']module["'][^>]+src\s*=\s*["']([^"']+)["']/
        );
        if (scriptMatch) {
          const src = scriptMatch[1].replace(/^\//, "");
          scriptPath = path.resolve(root, src);
        }
      }
      if (scriptPath && fs.existsSync(scriptPath)) {
        const js = fs.readFileSync(scriptPath, "utf-8");
        extractUsedTagNames(js).forEach((t) => used.add(t));
        resolvedEntryPath = path.normalize(scriptPath);
      }
      if (!treeShake) {
        generatedImports = `/** Whole library: @velkin/ui/all */
import '${packageName}/all';
`;
      } else {
        const imports = [...used].map((tag) => getCoreImportPath(tag, packageName)).filter(Boolean).map((p) => `import '${p}';`).join("\n");
        generatedImports = imports ? `/** Auto-imported by @velkin/ui (only used components) */
${imports}
` : "";
      }
    },
    resolveId(id) {
      if (id === VIRTUAL_ID_QUERY || id === VIRTUAL_ID) return VIRTUAL_ID;
      if (id.startsWith("@velkin/ui/")) {
        const subpath = id.slice("@velkin/ui/".length);
        const full = path.join(CORE_DIST, subpath);
        if (fs.existsSync(full) && fs.statSync(full).isFile()) return full;
      }
      return null;
    },
    load(id) {
      if (id !== VIRTUAL_ID) return null;
      return generatedImports;
    },
    transform(code, id) {
      if (!resolvedEntryPath || !generatedImports) return null;
      const normalizedId = path.normalize(id);
      if (normalizedId !== resolvedEntryPath) return null;
      return {
        code: `import '${VIRTUAL_ID_QUERY}';
${code}`,
        map: null
      };
    }
  };
}
function loadVueComponentsPlugin() {
  const id = "unplugin-vue-components/vite";
  try {
    require2.resolve(id);
  } catch (error) {
    if (error.code === "MODULE_NOT_FOUND") return null;
    throw error;
  }
  const loaded = require2(id);
  return typeof loaded === "function" ? loaded : loaded.default;
}
function coreVueComponentsVitePlugin(options = {}, required = false) {
  const Components = loadVueComponentsPlugin();
  if (!Components) {
    if (!required) return [];
    throw new Error('velkin({ mode: "vue" }) needs unplugin-vue-components. Install it.');
  }
  return Components({
    dts: options.dts !== false,
    ...options.componentsOptions
  });
}
function velkin(options = {}) {
  const { mode, ...rest } = options;
  if (mode === "auto-import") {
    return coreAutoImportVitePlugin(rest);
  }
  return coreVueComponentsVitePlugin(rest, mode === "vue");
}
export {
  velkin
};
