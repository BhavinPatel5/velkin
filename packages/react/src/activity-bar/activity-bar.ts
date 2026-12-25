import * as React from "react";
import { createComponent, EventName } from "@lit/react";
import {
  VuActivityBar as VuActivityBarElement,
  VuActivityChangeDetail,
} from "@velkin/ui/activity-bar";

export const VuActivityBar = createComponent({
  displayName: "ActivityBar",
  react: React,
  tagName: "vu-activity-bar",
  elementClass: VuActivityBarElement,
  events: {
    onVuChange: "vu-change" as EventName<CustomEvent<VuActivityChangeDetail>>,
  },
});
export type * from "@velkin/ui/activity-bar";
