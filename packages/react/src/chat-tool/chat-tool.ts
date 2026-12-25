import * as React from "react";
import { createComponent, EventName } from "@lit/react";
import {
  VuChatTool as VuChatToolElement,
  VuChatOpenChangeDetail,
  VuChatToolDecisionDetail,
} from "@velkin/ui/chat-tool";

export const VuChatTool = createComponent({
  displayName: "ChatTool",
  react: React,
  tagName: "vu-chat-tool",
  elementClass: VuChatToolElement,
  events: {
    onVuApprove: "vu-approve" as EventName<CustomEvent<VuChatToolDecisionDetail>>,
    onVuReject: "vu-reject" as EventName<CustomEvent<VuChatToolDecisionDetail>>,
    onVuOpenChange: "vu-open-change" as EventName<CustomEvent<VuChatOpenChangeDetail>>,
  },
});
export type * from "@velkin/ui/chat-tool";
