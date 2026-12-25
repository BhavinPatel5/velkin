import { ICONS } from "../icon.js";
import type { VuChatContextItem } from "./chat-types.js";

/** Glyph for each context kind (context chips and the composer's @ menu). */
export const CONTEXT_KIND_ICON: Record<VuChatContextItem["kind"], string> = {
  file: ICONS.document,
  folder: ICONS.folderOutline,
  selection: ICONS.filterOperator,
  symbol: ICONS.filterOperator,
  url: ICONS.openInNew,
  terminal: ICONS.filterOperator,
  image: ICONS.previewImage,
  doc: ICONS.previewText,
  region: ICONS.region,
};
