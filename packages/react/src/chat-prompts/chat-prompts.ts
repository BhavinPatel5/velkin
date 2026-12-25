import * as React from "react";
import { createComponent, EventName } from "@lit/react";
import {
  VuChatPrompts as VuChatPromptsElement,
  VuChatSuggestionSelectDetail,
} from "@velkin/ui/chat-prompts";

export const VuChatPrompts = createComponent({
  displayName: "ChatPrompts",
  react: React,
  tagName: "vu-chat-prompts",
  elementClass: VuChatPromptsElement,
  events: {
    onVuSuggestionSelect: "vu-suggestion-select" as EventName<
      CustomEvent<VuChatSuggestionSelectDetail>
    >,
  },
});
export type * from "@velkin/ui/chat-prompts";
