import * as React from "react";
import { createComponent, EventName } from "@lit/react";
import {
  VuChatMessageActions as VuChatMessageActionsElement,
  VuChatFeedbackDetail,
} from "@velkin/ui/chat-message-actions";

export const VuChatMessageActions = createComponent({
  displayName: "ChatMessageActions",
  react: React,
  tagName: "vu-chat-message-actions",
  elementClass: VuChatMessageActionsElement,
  events: {
    onVuFeedback: "vu-feedback" as EventName<CustomEvent<VuChatFeedbackDetail>>,
  },
});
export type * from "@velkin/ui/chat-message-actions";
