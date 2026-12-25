import { briefComponentDoc, typesNamedIn } from "./component-docs-brief.js";
import { getDesignRules } from "./design-rules.js";
import { getVelkinComponentDocs, getVelkinComponentDocsBatch, type DocsApiTables } from "./docs.js";
import { enrichComponentDoc, type EnrichedComponentDoc } from "./docs-site-enrichment.js";
import { McpErrorCode, mcpToolErr } from "./mcp-tool-errors.js";
import { searchCatalog } from "./search.js";
import { withVelkinMcpMeta } from "./mcp-response-meta.js";

export type ComponentDocsRequest = {
  name?: string | null;
  names?: string[] | null;
  surface?: "props" | "events" | "slots" | "methods" | "parts" | "types" | "design" | null;
  /** `brief` (default) writes one line per prop, event and slot; `full` returns the tables. */
  detail?: "brief" | "full" | null;
  enrich?: boolean | null;
};

/** Puts the design rules before the API, where a long answer that is cut off still has them. */
function withDesignRules<T extends { slug: string }>(doc: T) {
  const designRules = getDesignRules(doc.slug);
  return designRules ? { designRules, ...doc } : doc;
}

function typesOf(rows: Array<{ type: string }> | undefined, typeDefs: DocsApiTables["typeDefs"]) {
  const found = typesNamedIn((rows ?? []).map((row) => row.type).join(" "), typeDefs);
  return found.length ? { typeDefs: found } : {};
}

function filterSurface<T extends { api: DocsApiTables }>(doc: T, surface?: string | null): T {
  if (!doc || !surface) return doc;
  const api = doc.api;
  const filtered = { ...doc, api: {} as DocsApiTables };
  if (surface === "props") {
    filtered.api = { props: api.props, ...typesOf(api.props, api.typeDefs) };
  } else if (surface === "events") {
    filtered.api = { events: api.events, ...typesOf(api.events, api.typeDefs) };
  } else if (surface === "slots") filtered.api = { slots: api.slots };
  else if (surface === "methods") filtered.api = { methods: api.methods };
  else if (surface === "parts") filtered.api = { parts: api.parts, cssProps: api.cssProps };
  else if (surface === "types") filtered.api = { typeDefs: api.typeDefs };
  return filtered;
}

/** One table of a component, and nothing of the rest. */
function onlySurface(doc: EnrichedComponentDoc, surface: string) {
  const { slug, tag, tier, status, api } = filterSurface(doc, surface);
  return { slug, tag, tier, status, api };
}

const PRO_LICENSE =
  'Pro components show a watermark until the app sets its key, once, before the first render: import { LicenseInfo } from "@velkin/license"; LicenseInfo.setLicenseKey(key).';

export async function handleGetVelkinComponentDocs(req: ComponentDocsRequest) {
  try {
    const names = req.names?.length ? req.names : req.name ? [req.name] : [];
    if (!names.length) {
      return mcpToolErr(McpErrorCode.COMPONENT_DOCS_FAILED, "Provide name or names");
    }

    const enrich = req.enrich !== false;
    const list = getVelkinComponentDocsBatch(names);
    const unknown = names
      .filter((name) => !getVelkinComponentDocs(name))
      .map((name) => ({
        name,
        similar: searchCatalog(name.replaceAll("-", " "))
          .slice(0, 3)
          .map(({ slug }) => slug),
      }));
    if (!list.length) {
      return mcpToolErr(McpErrorCode.UNKNOWN_COMPONENT, `Unknown component: ${names.join(", ")}`, {
        names,
        unknown,
      });
    }

    const enriched: EnrichedComponentDoc[] = enrich
      ? await Promise.all(list.map((d) => enrichComponentDoc(d)))
      : list;

    const { surface } = req;
    const full = Boolean(surface) || req.detail === "full";
    const components = enriched.map((d) => {
      if (surface && surface !== "design") return onlySurface(d, surface);
      if (surface) return withDesignRules(onlySurface(d, surface));
      return withDesignRules(full ? d : briefComponentDoc(d));
    });

    const layer = enriched.some((d) => d.enrichmentLayer === "live") ? "live+snapshot" : "snapshot";

    return {
      content: [
        {
          type: "text" as const,
          text: JSON.stringify(
            withVelkinMcpMeta(
              {
                ...(unknown.length ? { unknown } : {}),
                components,
                ...(list.some(({ tier }) => tier === "pro") ? { license: PRO_LICENSE } : {}),
              },
              {
                truthLayer: layer === "live+snapshot" ? "authoritative" : "snapshot",
                source:
                  layer === "live+snapshot"
                    ? "snapshot + mcp.velkinui.com/mcp"
                    : "data/docs-snapshot.json",
                agentMust:
                  "Use api.* for props/events truth. The fields of items, columns, series and event details are in api.typeDefs: never guess them. Follow designRules. Start from the example; get_component_usage has it for Lit and Vue. In React the event vu-change is onVuChange.",
              },
            ),
            null,
            full ? 2 : 1,
          ),
        },
      ],
    };
  } catch (err) {
    return mcpToolErr(
      McpErrorCode.COMPONENT_DOCS_FAILED,
      err instanceof Error ? err.message : String(err),
    );
  }
}
