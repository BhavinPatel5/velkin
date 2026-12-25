import * as React from "react";
import { createComponent, EventName } from "@lit/react";
import { VuButton as VuButtonElement, VuButtonHoldDetail } from "@velkin/ui/button";

export const VuButton = createComponent({
  displayName: "Button",
  react: React,
  tagName: "vu-button",
  elementClass: VuButtonElement,
  events: {
    onClick: "click" as EventName<MouseEvent>,
    onVuHold: "vu-hold" as EventName<CustomEvent<VuButtonHoldDetail>>,
  },
});
export type * from "@velkin/ui/button";
