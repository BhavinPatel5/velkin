// @vitest-environment node
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { beforeAll, expect, test } from "vitest";
import { AGENT_FILES, withGeneratedRules } from "../scripts/sync-agent-rules.mjs";
import { listAllComponentDocs } from "../src/docs.js";
import { createVelkinMcpServer } from "../src/server.js";

const docs = join(import.meta.dirname, "../docs");
const guides: Array<[string, string]> = [
  ...AGENT_FILES.map(
    ({ name, source }) => [name, readFileSync(source, "utf8")] as [string, string],
  ),
  ...readdirSync(docs).map(
    (name) => [name, readFileSync(join(docs, name), "utf8")] as [string, string],
  ),
];

/** Tool name → the arguments it takes. */
const tools = new Map<string, string[]>();
beforeAll(async () => {
  const [forClient, forServer] = InMemoryTransport.createLinkedPair();
  const client = new Client({ name: "test", version: "1.0.0" });
  await Promise.all([createVelkinMcpServer().connect(forServer), client.connect(forClient)]);
  for (const { name, inputSchema } of (await client.listTools()).tools) {
    tools.set(name, Object.keys(inputSchema.properties ?? {}));
  }
  await client.close();
});

test.each(AGENT_FILES)(
  "$name has the appearance props of the API and the design essentials of the guide",
  ({ source, copy }) => {
    const text = readFileSync(source, "utf8");
    const hint = "run: node packages/mcp/scripts/sync-agent-rules.mjs";
    expect(text, hint).toBe(withGeneratedRules(text, listAllComponentDocs()));
    expect(readFileSync(copy, "utf8"), hint).toBe(text);
  },
);

test.each(guides)("%s names only tools and arguments that exist", (_, text) => {
  /* A name in quotes is the value of an argument: `operation: "search_by_api"`. */
  const toolName = /(?<!")\b(?:get|velkin|validate|suggest|search|diff)_[a-z0-9_]+\b/g;
  for (const [name] of text.matchAll(toolName)) expect([...tools.keys()]).toContain(name);
  /* `tool` (`argument`, `argument: value`) and `tool` with `argument: value`. */
  for (const [, name, inside, after] of text.matchAll(/`(\w+)` (?:\(([^)]*)\)|with (`[^`]*`))/g)) {
    if (!tools.has(name!)) continue;
    for (const [, argument] of (inside ?? after)!.matchAll(/`(\w+)(?::[^`]*)?`/g)) {
      if (tools.has(argument!)) continue;
      expect(tools.get(name!), `argument of ${name}`).toContain(argument);
    }
  }
});

test("the advice about inputs and cards is true", () => {
  const props = (slug: string) =>
    listAllComponentDocs()
      .find((component) => component.slug === slug)!
      .api.props!.map((prop) => prop.name);
  for (const slug of ["input", "card"]) {
    expect(props(slug)).not.toContain("color");
    expect(props(slug)).not.toContain("tone");
  }
  for (const slug of ["alert", "chip"]) expect(props(slug)).toContain("color");
  expect(listAllComponentDocs().flatMap(({ slug }) => props(slug))).not.toContain("pill");
});
