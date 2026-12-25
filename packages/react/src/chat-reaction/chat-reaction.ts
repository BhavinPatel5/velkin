import * as React from "react";
import { createComponent, EventName } from "@lit/react";
import {
  VuChatReaction as VuChatReactionElement,
  VuChatReactionToggleDetail,
} from "@velkin/ui/chat-reaction";

export const VuChatReaction = createComponent({
  displayName: "ChatReaction",
  react: React,
  tagName: "vu-chat-reaction",
  elementClass: VuChatReactionElement,
  events: {
    onVuChange: "vu-change" as EventName<CustomEvent<VuChatReactionToggleDetail>>,
  },
});
export type * from "@velkin/ui/chat-reaction";
