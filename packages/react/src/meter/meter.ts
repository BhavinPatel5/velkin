import * as React from "react";
import { createComponent } from "@lit/react";
import { VuMeter as VuMeterElement } from "@velkin/ui/meter";

export const VuMeter = createComponent({
  displayName: "Meter",
  react: React,
  tagName: "vu-meter",
  elementClass: VuMeterElement,
  events: {},
});
export type * from "@velkin/ui/meter";
