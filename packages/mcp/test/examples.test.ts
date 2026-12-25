// @vitest-environment node
import { expect, test } from "vitest";
import { EXAMPLES } from "../scripts/examples.mjs";
import { usageSnippets } from "../scripts/usage-snippets.mjs";
import { listAllComponentDocs } from "../src/docs.js";

const components = listAllComponentDocs();
const slugs = Object.keys(EXAMPLES);

test("every example belongs to a component and shows it", () => {
  const known = new Map(components.map((component) => [component.slug, component]));
  for (const slug of slugs) {
    expect(known.has(slug), slug).toBe(true);
    expect(known.get(slug)!.snippets!.lit, slug).toContain(`<vu-${slug}`);
  }
});

/** Parts of another component, which gives them their data, or with too much data for an example. */
const PARTS = new Set([
  ...["scheduler-agenda", "scheduler-editor", "scheduler-month", "scheduler-time-grid"],
  ...["scheduler-year", "flow-context-menu", "draw"],
  /* Work without the list. */
  ...["code-editor", "rich-text-editor"],
]);

test("every component with a required list has an example with data", () => {
  const missing = components
    .filter(({ slug, api }) => {
      const isEmptyList = (prop: { type: string; default: string }) =>
        /^(readonly )?Vu\w+\[\]$/.test(prop.type) && prop.default === "[]";
      return !EXAMPLES[slug] && !PARTS.has(slug) && api.props?.some(isEmptyList);
    })
    .map(({ slug }) => slug);
  expect(missing).toEqual([]);
});

test("an example has the same meaning in every framework", () => {
  const example = {
    state: { open: "false" },
    body: `<vu-chip id="a" iconOnly value={open} items={[{ a: { b: 1 } }]} onVuChange={(e) => setOpen(e.detail.open)} />`,
  };
  const { react, lit, vue } = usageSnippets(example, "vu-chip", () => ({
    react: { name: "VuChip", from: "react/chip" },
    lit: "ui/chip",
    vue: { name: "VuChip", from: "vue/chip" },
  }));
  expect(react).toContain("const [open, setOpen] = useState(false);");
  expect(react).toContain(example.body.replace("vu-chip", "VuChip"));
  expect(lit).toContain(
    '<vu-chip id="a" icononly .value=${this.open} .items=${[{ a: { b: 1 } }]} @vu-change=${(e) => (this.open = e.detail.open)}></vu-chip>',
  );
  expect(vue).toContain(
    '<VuChip id="a" iconOnly :value="open" :items="[{ a: { b: 1 } }]" @vu-change="(e) => (open = e.detail.open)" />',
  );
});
