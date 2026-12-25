import * as React from "react";
import { createComponent, EventName } from "@lit/react";
import {
  VuAgentSessions as VuAgentSessionsElement,
  VuAgentSessionDetail,
} from "@velkin/ui/agent-sessions";

export const VuAgentSessions = createComponent({
  displayName: "AgentSessions",
  react: React,
  tagName: "vu-agent-sessions",
  elementClass: VuAgentSessionsElement,
  events: {
    onVuSelect: "vu-select" as EventName<CustomEvent<VuAgentSessionDetail>>,
    onVuStop: "vu-stop" as EventName<CustomEvent<VuAgentSessionDetail>>,
  },
});
export type * from "@velkin/ui/agent-sessions";
