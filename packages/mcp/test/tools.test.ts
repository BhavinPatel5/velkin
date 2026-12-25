// @vitest-environment node
import { mkdirSync, mkdtempSync, realpathSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { readBundledIconNames } from "../scripts/icon-names.mjs";
import { resolveComponentEntry, resolveCorePackageRoot } from "../src/catalog.js";
import { handleGetChangelog } from "../src/changelog-tool.js";
import { getDocsPage, listDocsPaths } from "../src/docs-read.js";
import { getVelkinComponentDocs } from "../src/docs.js";
import { handleSearchIcons } from "../src/icon-tool.js";
import { isEntryFile } from "../src/server.js";
import { handleValidateComponentUsage } from "../src/validate-tool.js";

const parse = (result: { content: Array<{ text: string }> }) => JSON.parse(result.content[0]!.text);
let folder = "";
beforeEach(() => {
  folder = realpathSync(mkdtempSync(join(tmpdir(), "velkin-mcp-")));
});
afterEach(() => {
  vi.restoreAllMocks();
  rmSync(folder, { recursive: true, force: true });
});

test("finds a component by every name the docs use", () => {
  for (const [name, slug] of [
    ["VuDialog", "dialog"],
    ["DatePicker", "date-picker"],
    ["Date Picker", "date-picker"],
    ["vu-date-picker", "date-picker"],
    ["@velkin/ui-pro/data-table", "data-table"],
    ["@velkin/react-pro/data-table", "data-table"],
    ["@velkin/react/list-item", "listitem"],
    ["VuListitem", "listitem"],
    [" button ", "button"],
  ] as const) {
    expect(getVelkinComponentDocs(name)?.slug, name).toBe(slug);
    expect(resolveComponentEntry(name), name).toMatchObject({ match: "exact", entry: { slug } });
  }
  for (const name of ["", "vu-", "VuNothing", "constructor"]) {
    expect(getVelkinComponentDocs(name), name).toBeNull();
  }
});

test("rejects values outside an enum", () => {
  const validate = (component: string, props: Record<string, unknown>) =>
    parse(handleValidateComponentUsage({ component, props }));
  const wrong = validate("button", { variant: "banana", size: "xxl" });
  expect(wrong.valid).toBe(false);
  expect(wrong.issues.map((i: { issue: string }) => i.issue)).toEqual([
    "invalid_enum",
    "invalid_enum",
  ]);
  expect(wrong.issues[1].suggestion).toContain('"md"');
  expect(validate("button", { size: "md", disabled: true }).valid).toBe(true);
  expect(validate("button", { disabled: "yes" }).issues[0].issue).toBe("type_mismatch");
  /* Types that also take other values stay allowed. */
  expect(validate("scheduler-month", { createColor: "#123456" }).valid).toBe(true);
  expect(validate("theme-switcher", { darkIcon: "ion:moon" }).valid).toBe(true);
  expect(validate("input", { value: "text", maxlength: null }).valid).toBe(true);
});

test("reads only the listed docs pages", () => {
  expect(getDocsPage("installation.md")?.content).toContain("npm install");
  expect(listDocsPaths()).toContain("installation.md");
  const own = resolve(import.meta.dirname, "../docs/installation.md");
  for (const path of [
    own,
    "../README.md",
    "..\\README.md",
    "D:\\secret.txt",
    "//server/share/a.md",
    "./installation.md",
    "docs/installation.md",
    "",
  ]) {
    expect(getDocsPage(path), path).toBeNull();
  }
});

test("starts a server only when its own file is the program", (context) => {
  const file = join(folder, "my-server.js");
  const link = join(folder, "velkin-link");
  writeFileSync(file, "");
  const url = pathToFileURL(file).href;
  expect(isEntryFile(url, file)).toBe(true);
  expect(isEntryFile(url, join(folder, "server", "mcp-stdio-entry.js"))).toBe(false);
  expect(isEntryFile(url, undefined)).toBe(false);
  try {
    symlinkSync(file, link);
  } catch {
    context.skip("Windows lets only administrators make links");
  }
  expect(isEntryFile(url, link)).toBe(true);
});

test("uses the @velkin/ui of the app it runs in", () => {
  const installed = join(folder, "node_modules/@velkin/ui");
  mkdirSync(installed, { recursive: true });
  writeFileSync(join(installed, "package.json"), '{ "version": "9.9.9", "exports": {} }');
  mkdirSync(join(folder, "src"));
  vi.spyOn(process, "cwd").mockReturnValue(join(folder, "src"));
  expect(resolveCorePackageRoot()).toBe(installed);

  const missing = parse(handleGetChangelog({}));
  expect(missing).toMatchObject({ found: false, installedVersion: "9.9.9" });
  expect(JSON.stringify(missing)).not.toContain(folder);

  writeFileSync(
    join(installed, "CHANGELOG.md"),
    "# Changelog\n\n## 9.9.9\n\n### Fixes\n\n- Dialog keeps focus\n",
  );
  expect(parse(handleGetChangelog({ component: "VuDialog" })).entries[0].fixes).toEqual([
    "Dialog keeps focus",
  ]);
});

test("lists every icon that ships with the library", () => {
  const icons = readBundledIconNames(resolve(import.meta.dirname, "../../../src/components/icon"));
  const all = parse(handleSearchIcons({ limit: 100 }));
  expect(all.total).toBe(icons.length);
  expect(icons.length).toBeGreaterThan(100);
  const found = parse(handleSearchIcons({ query: "arrow" })).icons;
  expect(found).toContain("ion:arrow-undo");
});

test.each([
  ["coffee", "ion:cafe-outline"],
  ["shop", "ion:storefront-outline"],
  ["delete", "ion:trash-outline"],
  ["customers", "ion:people-outline"],
  ["credit card", "ion:card-outline"],
  ["block", "ion:ban-outline"],
  ["package", "ion:cube-outline"],
  ["refund", "ion:arrow-undo-outline"],
])("finds an icon for “%s”", (query, icon) => {
  expect(parse(handleSearchIcons({ query })).icons[0]).toBe(icon);
});

test("reads every published version from the changelog that ships with the library", () => {
  vi.spyOn(process, "cwd").mockReturnValue(resolve(import.meta.dirname, "../../.."));
  const { entries } = parse(handleGetChangelog({}));
  expect(entries.map((entry: { version: string }) => entry.version)).toEqual(
    expect.arrayContaining(["0.1.3", "0.1.2", "0.1.1", "0.1.0"]),
  );
  for (const entry of entries) {
    expect([...entry.breaking, ...entry.features, ...entry.fixes]).not.toHaveLength(0);
    expect(entry.date, entry.version).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  }
});
