import * as React from "react";
import { createComponent, EventName } from "@lit/react";
import {
  VuChatBranch as VuChatBranchElement,
  VuChatBranchChangeDetail,
} from "@velkin/ui/chat-branch";

export const VuChatBranch = createComponent({
  displayName: "ChatBranch",
  react: React,
  tagName: "vu-chat-branch",
  elementClass: VuChatBranchElement,
  events: {
    onVuBranchChange: "vu-branch-change" as EventName<CustomEvent<VuChatBranchChangeDetail>>,
  },
});
export type * from "@velkin/ui/chat-branch";
