import * as React from "react";
import { createComponent, EventName } from "@lit/react";
import {
  VuAgentProgressTask as VuAgentProgressTaskElement,
  VuAgentTaskChangeDetail,
} from "@velkin/ui/agent-progress-task";

export const VuAgentProgressTask = createComponent({
  displayName: "AgentProgressTask",
  react: React,
  tagName: "vu-agent-progress-task",
  elementClass: VuAgentProgressTaskElement,
  events: {
    onVuAgentTaskChange: "vu-agent-task-change" as EventName<CustomEvent<VuAgentTaskChangeDetail>>,
  },
});
export type * from "@velkin/ui/agent-progress-task";
