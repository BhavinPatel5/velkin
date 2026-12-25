import * as React from "react";
import { createComponent, EventName } from "@lit/react";
import {
  VuChatReactions as VuChatReactionsElement,
  VuChatReactionChangeDetail,
} from "@velkin/ui/chat-reactions";

export const VuChatReactions = createComponent({
  displayName: "ChatReactions",
  react: React,
  tagName: "vu-chat-reactions",
  elementClass: VuChatReactionsElement,
  events: {
    onVuChange: "vu-change" as EventName<CustomEvent<VuChatReactionChangeDetail>>,
  },
});
export type * from "@velkin/ui/chat-reactions";
