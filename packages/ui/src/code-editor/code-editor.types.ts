/** A changed line marked in the gutter. */
export type VuEditorLineChange = { line: number; kind: "added" | "modified" | "deleted" };

/** `vu-input` detail. */
export type VuEditorInputDetail = { value: string };

/** `vu-cursor` detail (1-based). */
export type VuEditorCursorDetail = { line: number; column: number; selected: number };

/** `vu-inline-edit` detail: the instruction and the text it applies to (the selection, or the caret's line). */
export type VuEditorInlineEditDetail = {
  instruction: string;
  start: number;
  end: number;
  text: string;
};

/** `vu-accept-suggestion` detail. */
export type VuEditorSuggestionDetail = { suggestion: string };
