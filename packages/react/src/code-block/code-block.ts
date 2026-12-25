import * as React from "react";
import { createComponent, EventName } from "@lit/react";
import {
  VuCodeBlock as VuCodeBlockElement,
  VuChatFeedbackDetail,
  VuCodeActionDetail,
} from "@velkin/ui/code-block";

export const VuCodeBlock = createComponent({
  displayName: "CodeBlock",
  react: React,
  tagName: "vu-code-block",
  elementClass: VuCodeBlockElement,
  events: {
    onVuFeedback: "vu-feedback" as EventName<CustomEvent<VuChatFeedbackDetail>>,
    onVuInsert: "vu-insert" as EventName<CustomEvent<VuCodeActionDetail>>,
    onVuApply: "vu-apply" as EventName<CustomEvent<VuCodeActionDetail>>,
  },
});
export type * from "@velkin/ui/code-block";
