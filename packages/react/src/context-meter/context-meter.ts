import * as React from "react";
import { createComponent } from "@lit/react";
import { VuContextMeter as VuContextMeterElement } from "@velkin/ui/context-meter";

export const VuContextMeter = createComponent({
  displayName: "ContextMeter",
  react: React,
  tagName: "vu-context-meter",
  elementClass: VuContextMeterElement,
  events: {},
});
export type * from "@velkin/ui/context-meter";
