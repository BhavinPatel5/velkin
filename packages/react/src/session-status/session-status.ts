import * as React from "react";
import { createComponent, EventName } from "@lit/react";
import { VuSessionStatus as VuSessionStatusElement } from "@velkin/ui/session-status";

export const VuSessionStatus = createComponent({
  displayName: "SessionStatus",
  react: React,
  tagName: "vu-session-status",
  elementClass: VuSessionStatusElement,
  events: {
    onVuStop: "vu-stop" as EventName<CustomEvent<void>>,
  },
});
export type * from "@velkin/ui/session-status";
