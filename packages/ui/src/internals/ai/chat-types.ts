/**
 * Shared chat / AI-chat API vocabulary.
 * Role axis is `from` (user | assistant | system); CSS maps to start/end (RTL-safe).
 * Apps own LLM/streaming stores; these types are UI + event contracts only.
 */

/** Message author role — public axis for alignment and chrome. */
export type VuChatMessageFrom = "user" | "assistant" | "system";

/** Delivery / stream status on a message row. */
export type VuChatMessageStatus = "sent" | "pending" | "error" | "streaming" | "stopped";

/** Density scale for chat chrome. */
export type VuChatSize = "sm" | "md" | "lg";

/** Tool-call card lifecycle. */
export type VuChatToolStatus =
  "pending" | "running" | "requires-action" | "complete" | "error" | "denied";

/** `vu-approve` / `vu-reject` from a tool call waiting for the user. */
/** How far an approval reaches: this call only, or every later call of the same kind. */
export type VuChatApprovalScope = "once" | "always";

export type VuChatToolDecisionDetail = { name: string; scope: VuChatApprovalScope };

/** A cited source. */
export type VuChatSource = { title: string; url?: string; snippet?: string };

/** Feedback action on a message. */
export type VuChatFeedbackKind = "copy" | "like" | "dislike" | "retry" | "edit" | "more";

/** `vu-submit` from composer / ai-chat. */
export type VuChatSubmitDetail = { value: string; context?: VuChatContextItem[] };

/** Item attached to a prompt as context (a file, folder, selection, symbol, link…). */
export type VuChatContextItem = {
  /** Stable id the app resolves (a path, URI or symbol id). */
  value: string;
  label: string;
  kind:
    "file" | "folder" | "selection" | "symbol" | "url" | "terminal" | "image" | "doc" | "region";
  detail?: string;
};

/** `vu-change` for composer draft text. */
export type VuChatComposerChangeDetail = { value: string };

/** `vu-suggestion-select` / prompt pick. */
export type VuChatSuggestionSelectDetail = { value: string };

/** `vu-feedback` from message actions; for `copy`, `ok` says whether the clipboard took the text. */
export type VuChatFeedbackDetail = { kind: VuChatFeedbackKind; value?: string; ok?: boolean };

/** `vu-load-older` when the user requests history. */
export type VuChatLoadOlderDetail = { reason: "user" | "sentinel" };

/** `vu-branch-change` when switching regenerated versions. */
export type VuChatBranchChangeDetail = { index: number; total: number };

/** `vu-close` when an attachment's remove control is used. */
export type VuChatAttachmentRemoveDetail = { name: string };

/** `vu-open-change` from disclosure panels (reasoning, sources). */
export type VuChatOpenChangeDetail = { open: boolean };

/** `vu-change` when a reaction is picked. */
export type VuChatReactionChangeDetail = { value: string };
