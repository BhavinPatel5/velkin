import { readFileSync, existsSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import { getCached } from "./cache.js";

export type VelkinComponentTier = "free" | "pro";

export type VelkinComponentEntry = {
  tag: string;
  slug: string;
  name: string;
  category?: string;
  tier: VelkinComponentTier;
  status?: string;
  since?: string | null;
  litImport: string;
  reactImport: string | null;
  vueImport: string;
  hasReact: boolean;
  summary: string;
  snippets?: { react?: string | null; lit?: string; vue?: string };
};

export type ResolvedComponent = {
  entry: VelkinComponentEntry;
  match: "exact" | "fuzzy";
  requested: string;
};

export function mcpPackageRoot(): string {
  try {
    const req = createRequire(import.meta.url);
    return dirname(req.resolve("@velkin/mcp/package.json"));
  } catch {
    const here = dirname(fileURLToPath(import.meta.url));
    return join(here, "..");
  }
}

/** `packageName` in the `node_modules` of `from` or a folder above it. */
function findInstalledPackage(packageName: string, from: string): string | null {
  for (let dir = resolve(from); ; dir = dirname(dir)) {
    const root = join(dir, "node_modules", packageName);
    if (existsSync(join(root, "package.json"))) return root;
    if (dirname(dir) === dir) return null;
  }
}

function readJson(path: string): unknown {
  return JSON.parse(readFileSync(path, "utf8"));
}

function resolvePackageRoot(
  packageName: string,
  envVar: string | undefined,
  monorepoFolder: string,
): string | null {
  const envRoot = envVar?.trim();
  if (envRoot && existsSync(join(resolve(envRoot), "package.json"))) {
    return resolve(envRoot);
  }
  /* The app's own version first: with `npx` this server runs from another folder. */
  const installed =
    findInstalledPackage(packageName, process.cwd()) ??
    findInstalledPackage(packageName, dirname(fileURLToPath(import.meta.url)));
  if (installed) return installed;
  try {
    return dirname(createRequire(import.meta.url).resolve(`${packageName}/package.json`));
  } catch {
    const mono = join(mcpPackageRoot(), "..", monorepoFolder);
    if (existsSync(join(mono, "package.json"))) return mono;
    return null;
  }
}

export function resolveCorePackageRoot(): string | null {
  return resolvePackageRoot("@velkin/ui", process.env.VELKIN_UI_PACKAGE_ROOT, "ui");
}

export function resolveProPackageRoot(): string | null {
  return resolvePackageRoot("@velkin/ui-pro", process.env.VELKIN_UI_PRO_PACKAGE_ROOT, "ui-pro");
}

export function getMainPackageVersion(): string | null {
  const root = resolveCorePackageRoot();
  if (!root) return null;
  try {
    const pkg = readJson(join(root, "package.json")) as { version?: string };
    return pkg.version ?? null;
  } catch {
    return null;
  }
}

function loadSnapshot(): { components: VelkinComponentEntry[]; generatedAt: string } {
  const snapPath = join(mcpPackageRoot(), "data/docs-snapshot.json");
  if (!existsSync(snapPath)) {
    throw new Error("Missing data/docs-snapshot.json — run: npm run build --workspace=@velkin/mcp");
  }
  const raw = readJson(snapPath) as { components: VelkinComponentEntry[]; generatedAt: string };
  return raw;
}

export function loadVelkinComponentsCached(): VelkinComponentEntry[] {
  return getCached("velkin-components", 60_000, () => loadSnapshot().components);
}

/** `vu-date-picker`, `VuDatePicker`, `DatePicker`, `Date Picker` and import paths → `date-picker`. */
export function normalizeComponentKey(input: string): string {
  return input
    .trim()
    .replace(/^@velkin\/[\w-]+\//i, "")
    .replace(/([a-z0-9])([A-Z])/g, "$1-$2")
    .toLowerCase()
    .replace(/[\s_]+/g, "-")
    .replace(/[^a-z0-9-]/g, "")
    .replace(/^vu-/, "");
}

/** The component a tag, class name, display name or import path means. */
export function findComponent<T extends { slug: string }>(components: T[], name: string): T | null {
  /* Without dashes, because a folder or class can be split differently: `list-item`, `VuListitem`. */
  const squash = (key: string) => key.replace(/-/g, "");
  const key = squash(normalizeComponentKey(name));
  return key ? (components.find((c) => squash(c.slug) === key) ?? null) : null;
}

/** Components with `text` in the name, tag or summary. */
export function findByText<T extends { slug: string; name: string; tag: string; summary: string }>(
  components: T[],
  text: string,
): T[] {
  const q = text.trim().toLowerCase();
  if (!q) return [];
  const key = normalizeComponentKey(text);
  return components.filter(
    (c) =>
      c.slug.includes(q) ||
      (key !== "" && c.slug.includes(key)) ||
      c.name.toLowerCase().includes(q) ||
      c.tag.includes(q) ||
      c.summary.toLowerCase().includes(q),
  );
}

export function fitsTier(item: { tier: string }, tier?: string | null): boolean {
  return !tier || tier === "all" || item.tier === tier;
}

/** What a list needs of a component. Its API is large and has a tool of its own. */
export function toCatalogEntry(c: VelkinComponentEntry) {
  return {
    slug: c.slug,
    tag: c.tag,
    name: c.name,
    category: c.category,
    tier: c.tier,
    status: c.status,
    since: c.since,
    summary: c.summary,
    reactImport: c.reactImport,
    vueImport: c.vueImport,
    litImport: c.litImport,
  };
}

export function resolveComponentEntry(query: string): ResolvedComponent | null {
  const key = normalizeComponentKey(query);
  if (!key) return null;
  const components = loadVelkinComponentsCached();
  const exact = findComponent(components, query);
  if (exact) return { entry: exact, match: "exact", requested: query };
  const fuzzy = components.find(
    (c) => c.slug.includes(key) || c.name.toLowerCase().includes(key) || c.tag.includes(key),
  );
  if (fuzzy) return { entry: fuzzy, match: "fuzzy", requested: query };
  return null;
}

export function listComponentExportsFromPackage(packageRoot: string): string[] {
  const pkg = readJson(join(packageRoot, "package.json")) as { exports?: Record<string, unknown> };
  const exports = pkg.exports ?? {};
  return Object.keys(exports)
    .filter((k) => k.startsWith("./") && !k.includes("*") && k !== "./")
    .map((k) => k.slice(2))
    .filter(
      (k) =>
        !["vite", "webpack", "rollup", "auto-import", "custom-elements.json", "all"].includes(k),
    )
    .sort();
}
