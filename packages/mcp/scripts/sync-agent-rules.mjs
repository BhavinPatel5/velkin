#!/usr/bin/env node
/**
 * Writes the appearance props of every component and the design essentials of docs/design-guidelines.md
 * into the agent templates, so the rules that customers' agents follow cannot differ from the API or from
 * the guide. create-velkin-app ships copies of the same files.
 * Runs in the package build, after the docs snapshot; test/agent-rules.test.ts fails when it is stale.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const templates = path.resolve(here, "../templates");
const copies = path.resolve(here, "../../create-velkin-app/templates/shared");

export const AGENT_FILES = ["AGENTS.md", "SKILL.md"].map((name) => ({
  name,
  source: path.join(templates, name),
  copy: path.join(copies, name),
}));

const APPEARANCE = "Generated from the component API";
const ESSENTIALS = "Design essentials";
const guide = path.resolve(here, "../docs/design-guidelines.md");

const APPEARANCE_PROPS = ["variant", "color", "tone", "size", "radius"];
/** A group with more components than this is described, not listed. */
const MAX_LISTED = 20;

/** `null | "sm" | "md"` → `` `sm` | `md` ``; empty values only mean "not set". */
function describeValues(propName, prop) {
  const values = (prop.typeExpanded || prop.type)
    .split("|")
    .map((value) => value.trim())
    .filter((value) => !["", "null", "undefined", '""'].includes(value));
  if (propName === "color" && values.join() === "string") return "a CSS color";
  return values.map((value) => `\`${value.replace(/^"|"$/g, "")}\``).join(" | ");
}

/** A Markdown list: each appearance prop, the values it takes, and the components that take them. */
export function appearanceRules(components) {
  return APPEARANCE_PROPS.map((propName) => {
    const groups = new Map();
    for (const { slug, api } of components) {
      const prop = (api.props ?? []).find((entry) => entry.name === propName);
      if (!prop) continue;
      const values = describeValues(propName, prop);
      groups.set(values, [...(groups.get(values) ?? []), slug]);
    }
    const isLong = (slugs) => slugs.length > MAX_LISTED;
    const lines = [...groups]
      .sort(([, a], [, b]) => isLong(a) - isLong(b) || b.length - a.length)
      .map(([values, slugs]) => {
        const names = isLong(slugs) ? "every other component that has it" : slugs.join(", ");
        return `  - ${values}: ${names}`;
      });
    return [`- \`${propName}\``, ...lines].join("\n");
  }).join("\n");
}

/** Where the text between the two markers called `name` starts and ends. */
function findSection(text, name) {
  const marker = `<!-- ${name}: start -->`;
  const start = text.indexOf(marker) + marker.length;
  const end = text.indexOf(`<!-- ${name}: end -->`);
  if (!text.includes(marker) || end < start) throw new Error(`Missing the markers of "${name}"`);
  return [start, end];
}

function withSection(text, name, content) {
  const [start, end] = findSection(text, name);
  return `${text.slice(0, start)}\n\n${content}\n\n${text.slice(end)}`;
}

/** The short list every agent gets, taken from the design guide. */
export function designEssentials() {
  const text = fs.readFileSync(guide, "utf8");
  return text.slice(...findSection(text, ESSENTIALS)).trim();
}

/** `text` with both generated lists up to date. */
export function withGeneratedRules(text, components) {
  const withEssentials = withSection(text, ESSENTIALS, designEssentials());
  return withSection(withEssentials, APPEARANCE, appearanceRules(components));
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const snapshot = path.resolve(here, "../data/docs-snapshot.json");
  const { components } = JSON.parse(fs.readFileSync(snapshot, "utf8"));
  for (const { source, copy } of AGENT_FILES) {
    const text = withGeneratedRules(fs.readFileSync(source, "utf8"), components);
    fs.writeFileSync(source, text, "utf8");
    fs.writeFileSync(copy, text, "utf8");
  }
  console.log(
    `Wrote appearance and design rules → ${AGENT_FILES.map((file) => file.name).join(", ")}`,
  );
}
