import * as React from "react";
import { createComponent } from "@lit/react";
import { VuTimeline as VuTimelineElement } from "@velkin/ui/timeline";

export const VuTimeline = createComponent({
  displayName: "Timeline",
  react: React,
  tagName: "vu-timeline",
  elementClass: VuTimelineElement,
  events: {},
});
export type * from "@velkin/ui/timeline";
