import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { velkin } from "@velkin/ui/webpack";
import { velkinReact } from "./webpack-plugin.js";

const here = path.dirname(fileURLToPath(import.meta.url));
const PREPEND_LOADER = path.join(here, "lit-ssr-prepend-loader.cjs");

const TRANSPILE = [
  "@velkin/ui",
  "@velkin/ui-pro",
  "@velkin/react",
  "@velkin/react-pro",
  "@velkin/license",
  "lit",
  "@lit/react",
  "@lit-labs/motion",
  "@lit-labs/ssr",
  "@lit-labs/ssr-react",
  "@lit-labs/ssr-client",
];

/** Looks from the app upwards (hoisted monorepos), then from this package (pnpm). */
function pkgRoot(siteRoot, name) {
  for (const from of [path.join(siteRoot, "package.json"), import.meta.url]) {
    for (const folder of createRequire(from).resolve.paths(name) ?? []) {
      const root = path.join(folder, name);
      if (fs.existsSync(path.join(root, "package.json"))) return fs.realpathSync(root);
    }
  }
  return null;
}

/** Lit's node builds set `isServer === true` — prefer `node` while keeping Next's `"..."`. */
function preferLitNodeConditions(config) {
  config.resolve ??= {};
  const existing = config.resolve.conditionNames ?? ["..."];
  config.resolve.conditionNames = ["node", ...existing.filter((name) => name !== "node")];
}

/** Prefer the app copy of Lit / motion without aliasing package roots (that skips `exports.node`). */
function dedupeLit(config, siteRoot) {
  config.resolve ??= {};
  const appNm = path.join(siteRoot, "node_modules");
  const modules = config.resolve.modules ?? ["node_modules"];
  config.resolve.modules = [
    appNm,
    ...modules.filter((entry) => entry !== appNm && entry !== "node_modules"),
    "node_modules",
  ];
}

/** Folder of `@lit-labs/ssr-client`, from `@lit-labs/ssr-react`, as pnpm does not link it anywhere else. */
function hydrateSupport(siteRoot) {
  const ssrReact = pkgRoot(siteRoot, "@lit-labs/ssr-react");
  const ssrClient = ssrReact && pkgRoot(ssrReact, "@lit-labs/ssr-client");
  return ssrClient;
}

function injectLitSsr(config, isServer, siteRoot) {
  const imports = ["@lit-labs/ssr-react/enable-lit-ssr.js"];
  if (isServer) imports.unshift("@velkin/ui/ssr");
  config.module ??= { rules: [] };
  config.module.rules ??= [];
  /*
   * `LitElement` takes over server HTML only when this support is there before its class is made;
   * otherwise it draws every component a second time. A theme provider in a server layout loads Lit
   * before any client file of the app, so the import goes into the file of `LitElement` itself.
   * Each build of Lit needs the support of the same build: their private names differ.
   */
  const support = isServer ? null : hydrateSupport(siteRoot);
  if (support) {
    const file = "lit-element-hydrate-support.js";
    config.module.rules.unshift(
      {
        test: /[\\/]lit-element[\\/]lit-element\.js$/,
        loader: PREPEND_LOADER,
        options: { imports: [path.join(support, file)] },
      },
      {
        test: /[\\/]lit-element[\\/]development[\\/]lit-element\.js$/,
        loader: PREPEND_LOADER,
        options: { imports: [path.join(support, "development", file)] },
      },
    );
  }
  config.module.rules.unshift({
    test: /[\\/]app[\\/].*\.(?:j|t)sx?$/,
    exclude: [/next[\\/]dist/, /node_modules/],
    loader: PREPEND_LOADER,
    options: { imports },
  });
}

/** As in webpack, a trailing "$" in a name means that only the exact request matches. */
function assignAliases(config, entries) {
  config.resolve ??= {};
  const current = config.resolve.alias;
  if (Array.isArray(current)) {
    const own = Object.entries(entries).map(([name, alias]) => ({
      name: name.replace(/\$$/, ""),
      alias,
      onlyModule: name.endsWith("$"),
    }));
    const names = new Set(own.map((entry) => entry.name));
    config.resolve.alias = [
      ...own,
      ...current.filter((entry) => {
        const name = typeof entry === "string" ? entry : entry?.name;
        return !names.has(name);
      }),
    ];
    return;
  }
  config.resolve.alias = { ...(current ?? {}), ...entries };
}

function aliasDeepExports(config, siteRoot, litLocalizeRuntime) {
  const ui = pkgRoot(siteRoot, "@velkin/ui");
  const pro = pkgRoot(siteRoot, "@velkin/ui-pro");
  config.resolve ??= {};
  config.resolve.extensionAlias = {
    ...(config.resolve.extensionAlias ?? {}),
    ".js": [".js", ".ts", ".tsx"],
  };
  const entries = {};
  if (ui) {
    const dist = path.join(ui, "dist");
    entries["@velkin/ui/ssr$"] = path.join(ui, "plugins/ssr/register.js");
    entries["@velkin/ui/ssr/hydrate"] = path.join(ui, "plugins/ssr/hydrate.js");
    entries["@velkin/ui/ssr/localize"] = path.join(ui, "plugins/ssr/localize.js");
    entries["@velkin/ui/internals"] = path.join(dist, "internals");
    entries["@velkin/ui/legacy"] = path.join(dist, "legacy");
    entries["@velkin/ui/theme-provider/internals"] = path.join(dist, "theme-provider/internals");
    if (litLocalizeRuntime !== false) {
      const localize =
        typeof litLocalizeRuntime === "string"
          ? litLocalizeRuntime
          : path.join(ui, "plugins/ssr/localize.js");
      entries[path.join(dist, "internals/utils/lit-localize-runtime.js")] = localize;
    }
  }
  if (pro) {
    entries["@velkin/ui-pro/file-picker/internals"] = path.join(pro, "dist/file-picker/internals");
  }
  assignAliases(config, entries);
}

function applyClientPlugins(config) {
  config.plugins ??= [];
  config.plugins.push(velkin(), velkinReact());
}

/**
 * Next.js webpack helper — deep Lit SSR, CE registry, DSD hydrate path, and auto-import plugins.
 * Consumer: `export default defineVelkin({ ...nextConfig })`.
 *
 * Note: under `next dev`, Lit's development export is expected (see lit.dev/docs/tools/development).
 * `next build` already resolves Lit's production build — no "dev mode" warning in prod.
 * Do not strip webpack `"..."` / rewrite `/development/` paths; that mixes Lit copies and breaks.
 */
export function defineVelkin(nextConfig = {}, options = {}) {
  const siteRoot = options.root ?? process.cwd();
  const transpile = new Set([...(nextConfig.transpilePackages ?? []), ...TRANSPILE]);

  return {
    ...nextConfig,
    transpilePackages: [...transpile],
    webpack(config, ctx) {
      const { isServer, nextRuntime } = ctx;
      if (isServer || nextRuntime === "nodejs") preferLitNodeConditions(config);
      dedupeLit(config, siteRoot);
      injectLitSsr(config, isServer, siteRoot);
      aliasDeepExports(config, siteRoot, options.litLocalizeRuntime);
      if (!isServer && options.autoImport !== false) applyClientPlugins(config);
      const prev = nextConfig.webpack;
      return typeof prev === "function" ? prev(config, ctx) : config;
    },
  };
}
