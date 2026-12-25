import * as React from "react";
import { createComponent, EventName } from "@lit/react";
import { VuChatMessage as VuChatMessageElement } from "@velkin/ui/chat-message";

export const VuChatMessage = createComponent({
  displayName: "ChatMessage",
  react: React,
  tagName: "vu-chat-message",
  elementClass: VuChatMessageElement,
  events: {
    onVuEditSubmit: "vu-edit-submit" as EventName<CustomEvent<{ value: string }>>,
    onVuEditCancel: "vu-edit-cancel" as EventName<CustomEvent<void>>,
  },
});
export type * from "@velkin/ui/chat-message";
