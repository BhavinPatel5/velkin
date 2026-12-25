// @vitest-environment node
import { afterEach, expect, test, vi } from "vitest";
import { handleGetVelkinComponentDocs } from "../src/component-docs-tool.js";
import { getVelkinComponentDocs } from "../src/docs.js";
import { handleSuggestComponent } from "../src/suggest-tool.js";

type Request = Parameters<typeof handleGetVelkinComponentDocs>[0];

const parse = (result: { content: { text: string }[] }) => JSON.parse(result.content[0]!.text);
const read = async (request: Request) =>
  parse(await handleGetVelkinComponentDocs({ enrich: false, ...request }));

afterEach(() => vi.unstubAllGlobals());

test("the website does not replace what the installed package says", async () => {
  const site = {
    slug: "drawer",
    description: "An old summary",
    docsUrl: "https://velkinui.com/docs/components/drawer",
    snippets: { react: "<VuDrawer>Drawer</VuDrawer>" },
    agentHints: ["An old hint"],
    related: ["dialog"],
  };
  const fetched = vi.fn(async () => Response.json(site));
  vi.stubGlobal("fetch", fetched);
  const [drawer] = (await read({ name: "drawer", detail: "full", enrich: true })).components;
  const own = getVelkinComponentDocs("drawer")!;
  expect(fetched).toHaveBeenCalled();
  expect(drawer.enrichmentLayer).toBe("live");
  expect(drawer.snippets).toEqual(own.snippets);
  expect(drawer.summary).toBe(own.summary);
  expect(drawer.agentHints).not.toContain("An old hint");
  expect(drawer.related).toEqual(["dialog"]);
});

test("names that do not exist are listed with what comes closest", async () => {
  const { components, unknown } = await read({ names: ["input", "textarea", "number-input"] });
  expect(components.map(({ slug }: { slug: string }) => slug)).toEqual(["input"]);
  expect(unknown.map(({ name }: { name: string }) => name)).toEqual(["textarea", "number-input"]);
  for (const { name, similar } of unknown) expect(similar, name).toContain("input");
  expect(await read({ name: "input" })).not.toHaveProperty("unknown");
});

test("a surface is that table and nothing else", async () => {
  const [props] = (await read({ name: "button", surface: "props" })).components;
  expect(Object.keys(props).sort()).toEqual(["api", "slug", "status", "tag", "tier"]);
  expect(props.api.props.length).toBeGreaterThan(5);
  const [design] = (await read({ name: "button", surface: "design" })).components;
  expect(design.designRules.length).toBeGreaterThan(0);
  expect(design).not.toHaveProperty("snippets");
});

test("only Pro components come with how to set the license", async () => {
  expect((await read({ names: ["scheduler", "button"] })).license).toContain("setLicenseKey");
  expect(await read({ name: "button" })).not.toHaveProperty("license");
});

test("methods say what they take, with the shape of it", async () => {
  const [{ api }] = (await read({ name: "notification" })).components;
  expect(api.methods.addNotification).toContain("(input: VuNotificationAddInput) => number");
  expect(JSON.stringify(api.typeDefs)).toContain("VuNotificationAddInput");
});

test("a description keeps its sentence around the word default", async () => {
  const [{ api }] = (await read({ name: "avatar" })).components;
  expect(JSON.stringify(api.props.name)).toMatch(/initials and default `alt`/);
});

test("a suggestion says what is experimental and what needs Pro", () => {
  const { suggestions } = parse(handleSuggestComponent({ description: "empty state" }));
  expect(suggestions[0]).toMatchObject({ slug: "empty-state", status: "experimental" });
  const { startFrom } = parse(handleSuggestComponent({ description: "schedule page" }));
  expect(startFrom[0].proComponents).toContain("scheduler");
});
