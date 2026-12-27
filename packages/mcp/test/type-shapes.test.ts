// @vitest-environment node
import { describe, expect, test } from "vitest";
import { handleGetVelkinComponentDocs } from "../src/component-docs-tool.js";
import { listAllComponentDocs, type DocsApiTables } from "../src/docs.js";

const components = listAllComponentDocs();

/** Types of the language, the browser and other packages, which have docs of their own. */
const KNOWN_ELSEWHERE = new Set([
  ...[
    "Array",
    "Date",
    "Error",
    "Map",
    "Promise",
    "ReadonlyArray",
    "ReadonlyMap",
    "ReadonlySet",
    "Set",
  ],
  ...["Extract", "NonNullable", "Omit", "Partial", "Readonly", "Record", "Intl"],
  ...["AbortSignal", "Blob", "CustomEvent", "Document", "Element", "Event", "File"],
  ...["FileSystemDirectoryHandle", "FileSystemFileHandle", "FormData", "FormDataEntryValue"],
  ...["HTMLElement", "KeyboardEvent", "MediaStream", "MouseEvent", "Node"],
  ...["ArrayBuffer", "DOMRect", "FocusOptions", "ScrollBehavior", "ScrollIntoViewOptions"],
  "ScrollLogicalPosition",
  /* lit, maplibre-gl, tiptap */
  ...[
    "TemplateResult",
    "MapLibreMap",
    "FitBoundsOptions",
    "FlyToOptions",
    "StyleSpecification",
    "AnyExtension",
    "Editor",
    "JSONContent",
  ],
  /* Classes inside the data table, only reached through the snapshot in its events. */
  ...["TableGroupViewModel", "TablePivotViewModel"],
]);
/** Element classes, such as `VuChip` in the detail of an event of its group. */
const elements = new Set(components.map(({ tag }) => tag.replace(/-/g, "")));

/** The type names in a piece of TypeScript, without those in comments and texts. */
function namesIn(code: string): string[] {
  const text = code.replace(/\/\*[\s\S]*?\*\//g, "").replace(/"[^"]*"/g, "");
  const parameters = /^<(\w+)/.exec(text)?.[1];
  return [...text.matchAll(/(?<![.\w])[A-Z]\w+/g)]
    .map(([name]) => name)
    .filter((name) => name !== parameters);
}

function undescribed({
  props = [],
  events = [],
  methods = [],
  typeDefs = [],
}: DocsApiTables): string[] {
  const described = new Set(typeDefs.map((def) => def.name));
  const code = [
    ...[...props, ...events].map((row) => row.type),
    ...methods.map((row) => row.signature ?? ""),
  ];
  return [...code, ...typeDefs.map((def) => def.definition)]
    .flatMap(namesIn)
    .filter(
      (name) =>
        !described.has(name) && !KNOWN_ELSEWHERE.has(name) && !elements.has(name.toLowerCase()),
    );
}

describe("the docs describe every type they name", () => {
  test.each(components.map(({ slug, api }) => [slug, api] as const))("%s", (_, api) => {
    expect(undescribed(api), "run: npm run extract-docs, then build @velkin/mcp").toEqual([]);
    for (const { name, definition } of api.typeDefs ?? []) {
      expect(name).toMatch(/^\w+$/);
      expect(definition.trim(), name).not.toBe("");
      /* A value of a constant, or a path in our source, tells a reader nothing. */
      expect(definition, name).not.toMatch(/(\(|keyof )typeof \w|import\(/);
    }
  });

  test("and the check notices a type without a definition", () => {
    const props = [{ name: "items", type: "VuThing[]", default: "[]", description: "" }];
    expect(undescribed({ props })).toEqual(["VuThing"]);
    const typeDefs = [{ name: "VuThing", definition: "{ /** Not `VuNote`. */ part?: VuPart; }" }];
    expect(undescribed({ props, typeDefs })).toEqual(["VuPart"]);
  });
});

const read = async (request: Parameters<typeof handleGetVelkinComponentDocs>[0]) => {
  const result = await handleGetVelkinComponentDocs({ ...request, enrich: false });
  return JSON.parse(result.content[0]!.text).components[0].api as DocsApiTables;
};

test("a definition has the fields with their explanations", async () => {
  const { typeDefs } = await read({ name: "nav-panel", detail: "full" });
  const { definition } = typeDefs!.find((def) => def.name === "VuNavPanelItem")!;
  expect(definition).toContain("label: string;");
  expect(definition).toMatch(/\/\*\* Selection key;[^*]*\*\/ value\?: string;/);
  expect(definition).not.toContain("key?:");
});

test("props or events alone still come with the types they need, and no others", async () => {
  const props = await read({ name: "nav-panel", surface: "props" });
  const names = props.typeDefs!.map((def) => def.name);
  expect(names).toContain("VuNavPanelItem");
  /* Named only by the item. */
  expect(names).toContain("VuNavPanelItemKind");
  expect(names).not.toContain("VuNavPanelChangeDetail");
  expect(undescribed(props)).toEqual([]);

  const events = await read({ name: "nav-panel", surface: "events" });
  expect(events.props).toBeUndefined();
  expect(events.typeDefs!.map((def) => def.name)).toContain("VuNavPanelChangeDetail");
  expect(undescribed(events)).toEqual([]);
});
