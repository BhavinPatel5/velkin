import * as React from "react";
import { createComponent, EventName } from "@lit/react";
import {
  VuChatSuggestions as VuChatSuggestionsElement,
  VuChatSuggestionSelectDetail,
} from "@velkin/ui/chat-suggestions";

export const VuChatSuggestions = createComponent({
  displayName: "ChatSuggestions",
  react: React,
  tagName: "vu-chat-suggestions",
  elementClass: VuChatSuggestionsElement,
  events: {
    onVuSuggestionSelect: "vu-suggestion-select" as EventName<
      CustomEvent<VuChatSuggestionSelectDetail>
    >,
  },
});
export type * from "@velkin/ui/chat-suggestions";
