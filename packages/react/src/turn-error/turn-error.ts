import * as React from "react";
import { createComponent, EventName } from "@lit/react";
import { VuTurnError as VuTurnErrorElement } from "@velkin/ui/turn-error";

export const VuTurnError = createComponent({
  displayName: "TurnError",
  react: React,
  tagName: "vu-turn-error",
  elementClass: VuTurnErrorElement,
  events: {
    onVuRetry: "vu-retry" as EventName<CustomEvent<void>>,
    onVuAction: "vu-action" as EventName<CustomEvent<void>>,
  },
});
export type * from "@velkin/ui/turn-error";
