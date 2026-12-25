// @vitest-environment node
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { expect, test } from "vitest";
import { getVelkinComponentDocs, listAllComponentDocs } from "../src/docs.js";
import { handleVelkinLint } from "../src/lint-tool.js";
import { findVelkinTags } from "../src/markup-scan.js";
import { RECIPES } from "../src/recipes.js";

const templates = join(import.meta.dirname, "../../create-velkin-app/templates");
const blocks = join(import.meta.dirname, "../blocks");
const examples = [
  ...RECIPES.map(({ id, react }) => [id, react]),
  ...readdirSync(blocks)
    .filter((file) => file.endsWith(".tsx"))
    .map((file) => [file, readFileSync(join(blocks, file), "utf8")]),
  ...["next/app/page.tsx", "vite-react/src/App.tsx"].map((file) => [
    file,
    readFileSync(join(templates, file), "utf8"),
  ]),
] as Array<[string, string]>;

/** Attributes React or the browser handles on every element. */
const COMMON = /^(key|ref|slot|style|className|id|on[A-Z](?!u[A-Z]).*|aria-.*|data-.*|\.\.\.)$/;

test.each(examples)("%s uses only props, events and slots that exist", (_, source) => {
  for (const tag of findVelkinTags(source)) {
    const docs = getVelkinComponentDocs(tag.name);
    expect(docs, tag.name).not.toBeNull();
    const props = (docs!.api.props ?? []).map((p) => p.name);
    const events = (docs!.api.events ?? []).map(
      (e) => "on" + e.name.replace(/(?:^|-)(\w)/g, (__, letter) => letter.toUpperCase()),
    );
    for (const { name } of tag.attributes) {
      if (!COMMON.test(name)) expect([...props, ...events], tag.name).toContain(name);
    }
    if (tag.end === null || source[tag.end - 2] === "/") continue;
    const content = source.slice(tag.end, source.indexOf(`</${tag.name}>`, tag.end));
    /* The first child tells which slot is used; without one it is the default slot. */
    const child = /^\s*<\w+([^>]*)>/.exec(content)?.[1];
    const slot = /\bslot="([\w-]+)"/.exec(child ?? "")?.[1] ?? "—";
    expect(
      (docs!.api.slots ?? []).map((s) => s.name),
      `${tag.name} slots`,
    ).toContain(slot);
  }
});

test.each(examples)("%s imports from packages that have the component", (_, source) => {
  const paths = listAllComponentDocs().flatMap((c) => [c.litImport, c.reactImport, c.vueImport]);
  for (const [, path] of source.matchAll(/["'](@velkin\/[^"']+)["']/g)) {
    expect(paths).toContain(path);
  }
});

test.each(examples)("%s passes our own lint", (_, source) => {
  const code = source.replace("// Pro tier", "// @velkin-pro");
  expect(JSON.parse(handleVelkinLint({ code }).content[0]!.text).findings).toEqual([]);
});

/* The panel knows its rows by `value`; with any other name the current page is not marked. */
test.each([
  ...examples,
  ["vite-vue/src/App.vue", readFileSync(join(templates, "vite-vue/src/App.vue"), "utf8")],
] as Array<[string, string]>)("%s gives navigation items a value", (_, source) => {
  if (!source.includes("<VuNavPanel")) return;
  expect(source).not.toMatch(/\bkey: /);
  expect(source).toMatch(/\{ value: /);
});

/* What is inside a tab item becomes its label. */
test.each(examples)("%s keeps content out of the tab items", (_, source) => {
  for (const tag of findVelkinTags(source)) {
    if (tag.name === "VuTabItem") expect(source[tag.end! - 2]).toBe("/");
  }
});

test.each(examples)("%s has buttons that say what they do", (_, source) => {
  expect(source).not.toMatch(/>\s*(OK|Submit|Yes|No|Click here)\s*<\/VuButton>/i);
});
