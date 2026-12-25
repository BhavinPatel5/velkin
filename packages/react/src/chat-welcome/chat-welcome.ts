import * as React from "react";
import { createComponent } from "@lit/react";
import { VuChatWelcome as VuChatWelcomeElement } from "@velkin/ui/chat-welcome";

export const VuChatWelcome = createComponent({
  displayName: "ChatWelcome",
  react: React,
  tagName: "vu-chat-welcome",
  elementClass: VuChatWelcomeElement,
  events: {},
});
export type * from "@velkin/ui/chat-welcome";
