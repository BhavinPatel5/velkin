import * as React from "react";
import { createComponent, EventName } from "@lit/react";
import {
  VuTerminalOutput as VuTerminalOutputElement,
  VuTerminalCommandDetail,
} from "@velkin/ui/terminal-output";

export const VuTerminalOutput = createComponent({
  displayName: "TerminalOutput",
  react: React,
  tagName: "vu-terminal-output",
  elementClass: VuTerminalOutputElement,
  events: {
    onVuApprove: "vu-approve" as EventName<CustomEvent<VuTerminalCommandDetail>>,
    onVuReject: "vu-reject" as EventName<CustomEvent<VuTerminalCommandDetail>>,
    onVuStop: "vu-stop" as EventName<CustomEvent<VuTerminalCommandDetail>>,
  },
});
export type * from "@velkin/ui/terminal-output";
