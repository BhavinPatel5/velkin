import type { DocsApiTables } from "./docs.js";
import type { EnrichedComponentDoc } from "./docs-site-enrichment.js";

type Row = { name: string; description: string };

/** The definitions of the types that `text` names, and of the types those name in turn. */
export function typesNamedIn(text: string, typeDefs: DocsApiTables["typeDefs"] = []) {
  const definitions = new Map(typeDefs.map((def) => [def.name, def.definition]));
  const found = new Set<string>();
  const add = (code: string) => {
    for (const [name] of code.replace(/\/\*[\s\S]*?\*\//g, "").matchAll(/\w+/g)) {
      const definition = definitions.get(name);
      if (definition === undefined || found.has(name)) continue;
      found.add(name);
      add(definition);
    }
  };
  add(text);
  return typeDefs.filter((def) => found.has(def.name));
}

/** A list of fixed values says more than the name of its type. */
function shortType({ type, typeExpanded = "" }: { type: string; typeExpanded?: string }) {
  const values = /^(("[^"]*"|-?[\d.]+|true|false|null|undefined)( \| |$))+$/;
  const text = values.test(typeExpanded) ? typeExpanded : type;
  return text.replaceAll('"', "'");
}

const oneLine = (text: string) => text.replace(/\s+/g, " ").trim();

const byName = <T extends Row>(rows: T[] | undefined, write: (row: T) => string) =>
  rows?.length
    ? Object.fromEntries(
        rows.map((row) => [row.name === "—" ? "default" : row.name, oneLine(write(row))]),
      )
    : undefined;

/**
 * What an agent needs to write the component, at about a third of the size of the full tables.
 * Left out: the import hints (the example has them), names of CSS parts without their texts, and
 * types that no prop or event names once their values are written in place.
 */
export function briefComponentDoc(doc: EnrichedComponentDoc) {
  const { api } = doc;
  const props = (api.props ?? []).map((prop) => {
    const initial = prop.default && prop.default !== "—" ? prop.default.replaceAll('"', "'") : "";
    return {
      ...prop,
      type: initial ? `${shortType(prop)} = ${initial}` : shortType(prop),
      description: initial
        ? prop.description.replace(/\s*\bDefault:? `[^`]*`( \([^)]*\))?\.?/, "")
        : prop.description,
    };
  });
  const named = [
    ...[...props, ...(api.events ?? [])].map((row) => row.type),
    ...(api.methods ?? []).map((row) => row.signature),
  ].join(" ");
  const typeDefs = typesNamedIn(named, api.typeDefs);
  return {
    slug: doc.slug,
    tag: doc.tag,
    tier: doc.tier,
    status: doc.status,
    summary: doc.summary,
    imports: { react: doc.reactImport, lit: doc.litImport, vue: doc.vueImport },
    example: doc.snippets?.react ?? doc.snippets?.lit,
    related: doc.related,
    api: {
      props: byName(props, (row) => `${row.type}. ${row.description}`),
      slots: byName(api.slots, (row) => row.description.replace(/^- /, "")),
      events: byName(api.events, (row) =>
        row.type && row.type !== "void" ? `${row.type}. ${row.description}` : row.description,
      ),
      methods: byName(api.methods, (row) =>
        [row.signature, row.description.replace(/^- /, "")].filter(Boolean).join(". "),
      ),
      typeDefs: typeDefs.length
        ? Object.fromEntries(
            typeDefs.map((def) => [def.name, oneLine(def.definition).replaceAll('"', "'")]),
          )
        : undefined,
      cssProps: byName(api.cssProps, (row) => row.description),
      parts: api.parts?.length ? api.parts.map((part) => part.name).join(", ") : undefined,
    },
  };
}
