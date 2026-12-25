import * as React from "react";
import { createComponent, EventName } from "@lit/react";
import {
  VuTerminalPanel as VuTerminalPanelElement,
  VuTerminalInputDetail,
  VuTerminalNewDetail,
  VuTerminalSessionDetail,
} from "@velkin/ui/terminal-panel";

export const VuTerminalPanel = createComponent({
  displayName: "TerminalPanel",
  react: React,
  tagName: "vu-terminal-panel",
  elementClass: VuTerminalPanelElement,
  events: {
    onVuSelect: "vu-select" as EventName<CustomEvent<VuTerminalSessionDetail>>,
    onVuNew: "vu-new" as EventName<CustomEvent<VuTerminalNewDetail>>,
    onVuClose: "vu-close" as EventName<CustomEvent<VuTerminalSessionDetail>>,
    onVuRestart: "vu-restart" as EventName<CustomEvent<VuTerminalSessionDetail>>,
    onVuSplit: "vu-split" as EventName<CustomEvent<VuTerminalSessionDetail>>,
    onVuInput: "vu-input" as EventName<CustomEvent<VuTerminalInputDetail>>,
    onVuInterrupt: "vu-interrupt" as EventName<CustomEvent<VuTerminalSessionDetail>>,
  },
});
export type * from "@velkin/ui/terminal-panel";
