import * as React from "react";
import { createComponent, EventName } from "@lit/react";
import { VuActionBar as VuActionBarElement, VuActionBarClearDetail } from "@velkin/ui/action-bar";

export const VuActionBar = createComponent({
  displayName: "ActionBar",
  react: React,
  tagName: "vu-action-bar",
  elementClass: VuActionBarElement,
  events: {
    onVuClear: "vu-clear" as EventName<CustomEvent<VuActionBarClearDetail>>,
  },
});
export type * from "@velkin/ui/action-bar";
