import * as React from "react";
import { createComponent, EventName } from "@lit/react";
import {
  VuChatHistory as VuChatHistoryElement,
  VuChatHistoryItemDetail,
  VuChatHistoryViewDetail,
} from "@velkin/ui/chat-history";

export const VuChatHistory = createComponent({
  displayName: "ChatHistory",
  react: React,
  tagName: "vu-chat-history",
  elementClass: VuChatHistoryElement,
  events: {
    onVuSelect: "vu-select" as EventName<CustomEvent<VuChatHistoryItemDetail>>,
    onVuDelete: "vu-delete" as EventName<CustomEvent<VuChatHistoryItemDetail>>,
    onVuViewChange: "vu-view-change" as EventName<CustomEvent<VuChatHistoryViewDetail>>,
  },
});
export type * from "@velkin/ui/chat-history";
