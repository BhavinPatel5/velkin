import * as React from "react";
import { createComponent } from "@lit/react";
import { VuTimelineItem as VuTimelineItemElement } from "@velkin/ui/timeline-item";

export const VuTimelineItem = createComponent({
  displayName: "TimelineItem",
  react: React,
  tagName: "vu-timeline-item",
  elementClass: VuTimelineItemElement,
  events: {},
});
export type * from "@velkin/ui/timeline-item";
