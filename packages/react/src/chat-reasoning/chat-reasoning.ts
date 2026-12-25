import * as React from "react";
import { createComponent, EventName } from "@lit/react";
import {
  VuChatReasoning as VuChatReasoningElement,
  VuChatOpenChangeDetail,
} from "@velkin/ui/chat-reasoning";

export const VuChatReasoning = createComponent({
  displayName: "ChatReasoning",
  react: React,
  tagName: "vu-chat-reasoning",
  elementClass: VuChatReasoningElement,
  events: {
    onVuOpenChange: "vu-open-change" as EventName<CustomEvent<VuChatOpenChangeDetail>>,
  },
});
export type * from "@velkin/ui/chat-reasoning";
