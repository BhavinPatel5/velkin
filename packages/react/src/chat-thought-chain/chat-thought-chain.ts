import * as React from "react";
import { createComponent } from "@lit/react";
import { VuChatThoughtChain as VuChatThoughtChainElement } from "@velkin/ui/chat-thought-chain";

export const VuChatThoughtChain = createComponent({
  displayName: "ChatThoughtChain",
  react: React,
  tagName: "vu-chat-thought-chain",
  elementClass: VuChatThoughtChainElement,
  events: {},
});
export type * from "@velkin/ui/chat-thought-chain";
