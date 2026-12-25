import * as React from "react";
import { createComponent, EventName } from "@lit/react";
import {
  VuCodeEditor as VuCodeEditorElement,
  VuEditorCursorDetail,
  VuEditorInlineEditDetail,
  VuEditorInputDetail,
  VuEditorSuggestionDetail,
} from "@velkin/ui/code-editor";

export const VuCodeEditor = createComponent({
  displayName: "CodeEditor",
  react: React,
  tagName: "vu-code-editor",
  elementClass: VuCodeEditorElement,
  events: {
    onVuInput: "vu-input" as EventName<CustomEvent<VuEditorInputDetail>>,
    onVuCursor: "vu-cursor" as EventName<CustomEvent<VuEditorCursorDetail>>,
    onVuAcceptSuggestion: "vu-accept-suggestion" as EventName<
      CustomEvent<VuEditorSuggestionDetail>
    >,
    onVuDismissSuggestion: "vu-dismiss-suggestion" as EventName<CustomEvent<void>>,
    onVuInlineEdit: "vu-inline-edit" as EventName<CustomEvent<VuEditorInlineEditDetail>>,
  },
});
export type * from "@velkin/ui/code-editor";
