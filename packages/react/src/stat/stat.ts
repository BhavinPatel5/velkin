import * as React from "react";
import { createComponent } from "@lit/react";
import { VuStat as VuStatElement } from "@velkin/ui/stat";

export const VuStat = createComponent({
  displayName: "Stat",
  react: React,
  tagName: "vu-stat",
  elementClass: VuStatElement,
  events: {},
});
export type * from "@velkin/ui/stat";
