import { readdirSync, readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { mcpPackageRoot } from "./catalog.js";

const DOCS_DIR = join(mcpPackageRoot(), "docs");

export function listDocsPaths(): string[] {
  if (!existsSync(DOCS_DIR)) return [];
  return readdirSync(DOCS_DIR)
    .filter((f) => f.endsWith(".md"))
    .sort();
}

export function getDocsPage(filename: string): { path: string; content: string } | null {
  /* Only a listed name, so no path from the caller ever reaches the file system. */
  const name = filename.replace(/^[\\/]+/, "");
  if (!listDocsPaths().includes(name)) return null;
  return { path: name, content: readFileSync(join(DOCS_DIR, name), "utf8") };
}
