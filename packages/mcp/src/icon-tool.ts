import { readFileSync } from "node:fs";
import { join } from "node:path";
import { mcpPackageRoot } from "./catalog.js";
import { withVelkinMcpMeta } from "./mcp-response-meta.js";
import { McpErrorCode, mcpToolErr } from "./mcp-tool-errors.js";

/** Full names of the icons inside `@velkin/ui`, written by the package build. */
function loadBundledIcons(): string[] {
  return JSON.parse(readFileSync(join(mcpPackageRoot(), "data/icon-names.json"), "utf8"));
}

/** Words that people use for an icon, and a part of its name. */
const OTHER_WORDS: Record<string, string> = {
  account: "person",
  address: "location",
  appointment: "calendar",
  bank: "card",
  bell: "notifications",
  bill: "receipt",
  block: "ban",
  coffee: "cafe",
  comment: "chatbubble",
  company: "business",
  customer: "people",
  dashboard: "grid",
  delete: "trash",
  delivery: "car",
  dentist: "medkit",
  discount: "pricetag",
  doctor: "medkit",
  edit: "create",
  email: "mail",
  external: "open",
  favorite: "heart",
  health: "medkit",
  invoice: "receipt",
  logout: "log-out",
  message: "chatbubble",
  money: "cash",
  order: "receipt",
  package: "cube",
  parcel: "cube",
  password: "key",
  payment: "card",
  phone: "call",
  photo: "image",
  product: "cube",
  refund: "arrow-undo",
  report: "bar-chart",
  scissors: "cut",
  security: "shield",
  shipping: "airplane",
  shop: "storefront",
  store: "storefront",
  success: "checkmark",
  tag: "pricetag",
  team: "people",
  truck: "bus",
  undo: "arrow-undo",
  upload: "cloud-upload",
  user: "person",
  video: "videocam",
};

/** Icons whose name has `word`, or what the word stands for. Outlined ones first. */
function findIcons(icons: string[], word: string): string[] {
  const singular = word.replace(/s$/, "");
  const parts = [word, OTHER_WORDS[word] ?? OTHER_WORDS[singular], singular];
  const found = parts.flatMap((part) => (part ? icons.filter((icon) => icon.includes(part)) : []));
  return [...new Set(found)].sort(
    (a, b) => Number(b.endsWith("-outline")) - Number(a.endsWith("-outline")),
  );
}

export type IconRequest = {
  query?: string | null;
  limit?: number | null;
};

export function handleSearchIcons(req: IconRequest) {
  try {
    const icons = loadBundledIcons();
    const q = req.query?.trim().toLowerCase() ?? "";
    const limit = req.limit ?? 20;

    const matched = q
      ? [...new Set([q, ...q.split(/\s+/)].flatMap((word) => findIcons(icons, word)))]
      : icons;

    const results = matched.slice(0, limit);

    return {
      content: [
        {
          type: "text" as const,
          text: JSON.stringify(
            withVelkinMcpMeta(
              {
                query: q,
                total: matched.length,
                icons: results,
                note: "These icons ship with @velkin/ui and work offline. Use the full name in 'icon' properties. Any other Iconify name (e.g. 'ion:home-outline') also works; the browser then loads it from the Iconify API.",
              },
              { truthLayer: "authoritative" },
            ),
            null,
            2,
          ),
        },
      ],
    };
  } catch (err) {
    return mcpToolErr(
      McpErrorCode.THEME_GUIDE_FAILED, // Reusing error class matching server.ts behavior
      err instanceof Error ? err.message : String(err),
    );
  }
}
