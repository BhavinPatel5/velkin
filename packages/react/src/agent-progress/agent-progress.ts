import * as React from "react";
import { createComponent, EventName } from "@lit/react";
import {
  VuAgentProgress as VuAgentProgressElement,
  VuChatOpenChangeDetail,
} from "@velkin/ui/agent-progress";

export const VuAgentProgress = createComponent({
  displayName: "AgentProgress",
  react: React,
  tagName: "vu-agent-progress",
  elementClass: VuAgentProgressElement,
  events: {
    onVuOpenChange: "vu-open-change" as EventName<CustomEvent<VuChatOpenChangeDetail>>,
  },
});
export type * from "@velkin/ui/agent-progress";
