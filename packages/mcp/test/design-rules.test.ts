import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, test } from "vitest";
import { getDefaultThemeStylesheet } from "../../../src/components/theme-provider/internals/theme-core.js";
import { handleGetVelkinComponentDocs } from "../src/component-docs-tool.js";
import { COMPONENT_DESIGN_RULES, WITHOUT_DESIGN_RULES } from "../src/design-rules.js";
import { listAllComponentDocs, type ComponentDocumentation } from "../src/docs.js";
import { handleGetThemeTokens } from "../src/theme-tool.js";
import { parseExpectedValues } from "../src/validate-tool.js";

const components = new Map(listAllComponentDocs().map((doc) => [doc.slug, doc]));
const theme = getDefaultThemeStylesheet();

const propOf = (doc: ComponentDocumentation, name: string) =>
  doc.api.props?.find((prop) => prop.name === name);
const hasSlot = (doc: ComponentDocumentation, name: string) =>
  doc.api.slots?.some((slot) => slot.name === name) ?? false;
const hasMethod = (doc: ComponentDocumentation, name: string) =>
  doc.api.methods?.some((method) => method.name === name) ?? false;

/** `VuNavPanel` → `nav-panel`. */
const slugOfWrapper = (name: string) =>
  name
    .slice(2)
    .replace(/(?<=[a-z0-9])(?=[A-Z])/g, "-")
    .toLowerCase();

/** What is wrong with the names in backticks in `text`; `own` is the component it is about, if any. */
function findUnknownNames(text: string, own?: ComponentDocumentation): string[] {
  const names = [...text.matchAll(/`([^`]+)`/g)].map((match) => match[1]!);
  const named = names.flatMap((name) => {
    const slug = /^vu-/.test(name)
      ? name.slice(3)
      : /^Vu[A-Z]/.test(name)
        ? slugOfWrapper(name)
        : "";
    return components.get(slug) ?? [];
  });
  const scope = own ? [own, ...named] : named;
  return names.filter((name) => {
    if (/^vu-/.test(name)) {
      const isEvent = scope.some((doc) => doc.api.events?.some((event) => event.name === name));
      return !components.has(name.slice(3)) && !isEvent;
    }
    if (/^Vu[A-Z]/.test(name)) return !components.has(slugOfWrapper(name));
    if (/^--vu-/.test(name)) return !theme.includes(`${name}:`);
    const [, attribute, value] = /^([\w-]+)="([^"]*)"$/.exec(name) ?? [];
    if (attribute === "slot") return !scope.some((doc) => hasSlot(doc, value!));
    if (attribute) {
      return !scope.some((doc) => {
        const prop = propOf(doc, attribute);
        if (!prop) return false;
        const allowed = parseExpectedValues(prop.typeExpanded || prop.type);
        /* A type that takes any text names the values that mean something in its description. */
        return allowed
          ? allowed.literals.includes(value!)
          : prop.description.includes(`\`${value}\``);
      });
    }
    /* A prop, slot or method name. */
    return !scope.some((doc) => propOf(doc, name) || hasSlot(doc, name) || hasMethod(doc, name));
  });
}

test("every component has design rules or is listed as having none", () => {
  const covered = [...Object.keys(COMPONENT_DESIGN_RULES), ...WITHOUT_DESIGN_RULES];
  expect(covered.toSorted()).toEqual([...components.keys()].toSorted());
});

describe("the rules name only what the API has", () => {
  test.each(Object.entries(COMPONENT_DESIGN_RULES))("%s", (slug, rules) => {
    expect(rules.length).toBeGreaterThan(0);
    for (const rule of rules) {
      expect(findUnknownNames(rule, components.get(slug)), rule).toEqual([]);
    }
  });
});

test("the design guide names only components, tokens and values that exist", () => {
  const guide = readFileSync(join(import.meta.dirname, "../docs/design-guidelines.md"), "utf8");
  const text = guide.replace(/^```[\s\S]*?^```/gm, "");
  const names = [...text.matchAll(/`((?:vu-|Vu[A-Z]|--vu-)[\w-]+|[\w-]+="[^"]*")`/g)];
  expect(names.length).toBeGreaterThan(50);
  /* A value counts when any component takes it. */
  const all = [...components.keys()].map((slug) => `\`vu-${slug}\``).join(" ");
  const unknown = names.flatMap(([name]) =>
    findUnknownNames(name.includes("=") ? `${name} ${all}` : name),
  );
  expect(unknown).toEqual([]);
});

test("the check itself notices a wrong prop, value, slot, tag and token", () => {
  const wrong = '`pill` `variant="filled"` `slot="nope"` `vu-stack` `--vu-space-99`';
  expect(findUnknownNames(wrong, components.get("button"))).toHaveLength(5);
  expect(findUnknownNames('`iconOnly` `variant="soft"`', components.get("button"))).toEqual([]);
});

test("the docs of a component come with its design rules, and with those alone when asked", async () => {
  const read = async (request: Parameters<typeof handleGetVelkinComponentDocs>[0]) => {
    const result = await handleGetVelkinComponentDocs({ ...request, enrich: false });
    return JSON.parse(result.content[0]!.text).components;
  };
  const [button, card] = await read({ names: ["vu-button", "card"] });
  expect(button.designRules).toEqual(COMPONENT_DESIGN_RULES.button);
  expect(card.designRules).toEqual(COMPONENT_DESIGN_RULES.card);
  expect(button.api.props.color).toContain("'primary'");
  const [design] = await read({ name: "button", surface: "design" });
  expect(design.designRules).toEqual(COMPONENT_DESIGN_RULES.button);
  expect(design.api).toEqual({});
  const [part] = await read({ name: "tab-item" });
  expect(part).not.toHaveProperty("designRules");
});

test("every text style the tokens tool lists is in the theme", () => {
  const answer = handleGetThemeTokens({ category: "typography" }).content[0]!.text;
  const { roles, families } = JSON.parse(answer).tokens.typography;
  for (const name of Object.keys({ ...roles, ...families })) expect(theme).toContain(`${name}:`);
});
