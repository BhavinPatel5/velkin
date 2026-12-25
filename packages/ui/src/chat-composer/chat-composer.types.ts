import type { VuChatContextItem } from "../internals/ai/chat-types.js";

/** Re-exports shared chat types used by <vu-chat-composer>. */
export type {
  VuChatContextItem,
  VuChatComposerChangeDetail,
  VuChatSubmitDetail,
  VuChatSize,
} from "../internals/ai/chat-types.js";

/** Composer run state: the send control follows the reply's lifecycle. */
export type VuChatComposerStatus = "ready" | "submitted" | "streaming" | "error";

/** One entry in the `@` (context) or `/` (command) menu. */
export type VuComposerSuggestion = {
  value: string;
  label: string;
  /** Context kind for `@` entries (picks the glyph and chip). Default: `file`. */
  kind?: VuChatContextItem["kind"];
  /** Secondary text (folder, line range, what a command does). */
  detail?: string;
};

/** `vu-context-change` detail: the context now attached to the draft. */
export type VuChatComposerContextDetail = {
  items: VuChatContextItem[];
};

/** `vu-command` detail: the command picked from the `/` menu. */
export type VuChatComposerCommandDetail = { value: string };
