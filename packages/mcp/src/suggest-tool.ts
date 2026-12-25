import { fitsTier, resolveComponentEntry } from "./catalog.js";
import { withVelkinMcpMeta } from "./mcp-response-meta.js";
import { McpErrorCode, mcpToolErr } from "./mcp-tool-errors.js";
import { explainedShare, listChoices, rankComponents, rankStartingPoints } from "./search.js";

export type SuggestRequest = {
  description: string;
  tier?: "free" | "pro" | "all" | null;
  limit?: number | null;
};

export type SuggestResult = {
  slug: string;
  name: string;
  tag: string;
  tier: "free" | "pro";
  status?: string;
  summary: string;
  rationale: string;
  reactImport: string | null;
  litImport: string;
};

const HOW_TO_GO_ON = [
  "For a whole page begin with startFrom: get_recipes (operation get, id = recipe), or the paragraph `guide` of get_docs design-guidelines.md.",
  "Then call get_velkin_component_docs for the components you use, before writing their props.",
].join(" ");

/**
 * Share of the request that the answer has to explain. Below it the match may rest on one word,
 * such as “invoice” in “invoice is late marker”, and the caller gets everything to choose from.
 */
const SURE_FROM = 0.5;

export function handleSuggestComponent(req: SuggestRequest) {
  try {
    const desc = req.description?.trim();
    if (!desc || desc.length < 2) {
      return mcpToolErr(
        McpErrorCode.SUGGEST_FAILED,
        "Provide a description of at least 2 characters.",
      );
    }

    const limit = Math.min(Math.max(req.limit ?? 5, 1), 20);
    const fits = (item: { tier: string }) => fitsTier(item, req.tier);

    const points = rankStartingPoints(desc).filter(({ point }) => fits(point));
    const startFrom = points.slice(0, 2).map(({ point }) => {
      const pro = point.components.filter(
        (slug) => resolveComponentEntry(slug)?.entry.tier === "pro",
      );
      return pro.length ? { ...point, proComponents: pro } : point;
    });
    const ranked = rankComponents(desc).filter(({ entry }) => fits(entry));
    const found = new Map(
      ranked.map(({ entry, reasons, part }) => [
        entry.slug,
        { entry, reasons: part ? [`for “${part}”`] : reasons },
      ]),
    );
    /* The parts of the page fill up the list. */
    for (const { title, components } of startFrom.slice(0, 1)) {
      for (const slug of components) {
        const entry = resolveComponentEntry(slug)?.entry;
        if (entry && !found.has(slug)) found.set(slug, { entry, reasons: [`part of: ${title}`] });
      }
    }
    const suggestions = [...found.values()]
      .filter(({ entry }) => fits(entry))
      .slice(0, limit)
      .map(({ entry, reasons }): SuggestResult => ({
        slug: entry.slug,
        name: entry.name,
        tag: entry.tag,
        tier: entry.tier,
        status: entry.status,
        summary: entry.summary,
        rationale: reasons.join("; ") || "related words",
        reactImport: entry.reactImport,
        litImport: entry.litImport,
      }));

    const nothing = !startFrom.length && !suggestions.length;
    const unsure = explainedShare(desc, ranked, points) < SURE_FROM;
    const answer = {
      query: desc,
      startFrom,
      suggestions,
      message: unsure
        ? `${nothing ? "Nothing matches" : "Only part of the words match in"} "${desc}". Compare with choices and take what fits, or ask again with other words, one need at a time.`
        : undefined,
      choices: unsure ? listChoices() : undefined,
    };
    return {
      content: [
        {
          type: "text" as const,
          text: JSON.stringify(
            withVelkinMcpMeta(answer, {
              truthLayer: "snapshot",
              agentMust: HOW_TO_GO_ON,
            }),
            null,
            2,
          ),
        },
      ],
    };
  } catch (err) {
    return mcpToolErr(
      McpErrorCode.SUGGEST_FAILED,
      err instanceof Error ? err.message : String(err),
    );
  }
}
