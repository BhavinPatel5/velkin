import * as React from "react";
import { createComponent } from "@lit/react";
import { VuChatThoughtStep as VuChatThoughtStepElement } from "@velkin/ui/chat-thought-step";

export const VuChatThoughtStep = createComponent({
  displayName: "ChatThoughtStep",
  react: React,
  tagName: "vu-chat-thought-step",
  elementClass: VuChatThoughtStepElement,
  events: {},
});
export type * from "@velkin/ui/chat-thought-step";
