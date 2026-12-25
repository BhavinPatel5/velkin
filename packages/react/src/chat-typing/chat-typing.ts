import * as React from "react";
import { createComponent } from "@lit/react";
import { VuChatTyping as VuChatTypingElement } from "@velkin/ui/chat-typing";

export const VuChatTyping = createComponent({
  displayName: "ChatTyping",
  react: React,
  tagName: "vu-chat-typing",
  elementClass: VuChatTypingElement,
  events: {},
});
export type * from "@velkin/ui/chat-typing";
