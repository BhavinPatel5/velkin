import { getRecipe, listRecipes } from "./recipes.js";
import { McpErrorCode, mcpToolErr } from "./mcp-tool-errors.js";
import { withVelkinMcpMeta } from "./mcp-response-meta.js";

const FOR_A_PATTERN = "Follow agentChecklist; call get_velkin_component_docs for each component.";
const FOR_A_PAGE = [
  "Write the files into one folder as they are, then adapt them: the name of the product, texts, links, places and example data become those of this app.",
  "Keep the structure, spacing and the loading, empty and error states. Remove what this app does not need; do not add decoration.",
  "The files are React. In Vue or Lit keep the structure, texts and CSS, and take the syntax from get_component_usage.",
  "A comment names the components that are still experimental: pin the exact Velkin version.",
  "Run velkin_lint, then look at the page at 375px and 1280px, in light and dark mode.",
].join(" ");

export function handleGetRecipes(req: { operation: "list" | "get"; id?: string | null }) {
  try {
    if (req.operation === "list") {
      return {
        content: [
          {
            type: "text" as const,
            text: JSON.stringify(
              withVelkinMcpMeta(
                { recipes: listRecipes() },
                {
                  truthLayer: "authoritative",
                  source: "packages/mcp/src/recipes.ts",
                  agentMust: "Call get with id before implementing a recipe.",
                },
              ),
              null,
              2,
            ),
          },
        ],
      };
    }

    const id = req.id?.trim();
    if (!id) return mcpToolErr(McpErrorCode.RECIPES_FAILED, "Provide id for get operation");
    const recipe = getRecipe(id);
    if (!recipe) return mcpToolErr(McpErrorCode.RECIPES_NOT_FOUND, `Unknown recipe: ${id}`, { id });

    return {
      content: [
        {
          type: "text" as const,
          text: JSON.stringify(
            withVelkinMcpMeta(
              { recipe },
              {
                truthLayer: "authoritative",
                agentMust: recipe.files ? FOR_A_PAGE : FOR_A_PATTERN,
              },
            ),
            null,
            2,
          ),
        },
      ],
    };
  } catch (err) {
    return mcpToolErr(
      McpErrorCode.RECIPES_FAILED,
      err instanceof Error ? err.message : String(err),
    );
  }
}
