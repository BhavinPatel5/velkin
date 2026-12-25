import * as React from "react";
import { createComponent } from "@lit/react";
import { VuChatMarkdown as VuChatMarkdownElement } from "@velkin/ui/chat-markdown";

export const VuChatMarkdown = createComponent({
  displayName: "ChatMarkdown",
  react: React,
  tagName: "vu-chat-markdown",
  elementClass: VuChatMarkdownElement,
  events: {},
});
export type * from "@velkin/ui/chat-markdown";
