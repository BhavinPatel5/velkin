// @vitest-environment node
import { expect, test } from "vitest";
import { briefComponentDoc } from "../src/component-docs-brief.js";
import { handleGetVelkinComponentDocs } from "../src/component-docs-tool.js";
import { listAllComponentDocs } from "../src/docs.js";

const components = listAllComponentDocs();
const briefs = components.map((doc) => ({ doc, brief: briefComponentDoc(doc) }));

test("the short docs keep every prop, slot, event, method and part", () => {
  for (const { doc, brief } of briefs) {
    const names = (rows: Array<{ name: string }> = []) =>
      rows.map(({ name }) => (name === "—" ? "default" : name)).sort();
    for (const key of ["props", "slots", "events", "methods", "cssProps"] as const) {
      const unique = [...new Set(names(doc.api[key]))];
      expect(Object.keys(brief.api[key] ?? {}).sort(), `${doc.slug} ${key}`).toEqual(unique);
    }
    expect(brief.api.parts?.split(", ") ?? []).toHaveLength(doc.api.parts?.length ?? 0);
  }
});

test("a prop has its values, its default once, and its text", () => {
  const { api } = briefs.find(({ doc }) => doc.slug === "button")!.brief;
  expect(api.props!.variant).toMatch(/^'solid' \| 'soft' \| .* = 'solid'\. Visual treatment/);
  expect(api.props!.variant).not.toContain("Default");
  expect(api.events!["vu-hold"]).toMatch(/^VuButtonHoldDetail\. /);
  expect(api.typeDefs).toHaveProperty("VuButtonHoldDetail");
});

test("every type that a line names is explained in the same answer", () => {
  for (const { doc, brief } of briefs) {
    const known = new Set((doc.api.typeDefs ?? []).map(({ name }) => name));
    const lines = [
      ...Object.values(brief.api.props ?? {}),
      ...Object.values(brief.api.events ?? {}),
    ];
    for (const line of lines) {
      const [name] = /^\w+/.exec(line) ?? [];
      if (name && known.has(name)) expect(brief.api.typeDefs, doc.slug).toHaveProperty(name);
    }
  }
});

test("no prop is listed twice, under its own name and that of its attribute", () => {
  for (const { slug, api } of components) {
    const names = (api.props ?? []).map(({ name }) => name.toLowerCase());
    expect(names.length, slug).toBe(new Set(names).size);
  }
});

test("the answer stays small, and the tables are there when asked for", async () => {
  const size = async (detail?: "full") => {
    const names = components.map(({ slug }) => slug);
    const answer = await handleGetVelkinComponentDocs({ names, detail, enrich: false });
    return answer.content[0]!.text.length;
  };
  /* An agent reads the docs of ten or more components for one page. */
  expect((await size()) / components.length).toBeLessThan(4500);
  expect(await size("full")).toBeGreaterThan((await size()) * 1.8);
  const full = await handleGetVelkinComponentDocs({
    name: "dialog",
    detail: "full",
    enrich: false,
  });
  expect(JSON.parse(full.content[0]!.text).components[0].api.cssProps).toContainEqual(
    expect.objectContaining({ name: "--dialog-max-width" }),
  );
});
