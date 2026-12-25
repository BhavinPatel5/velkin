import * as React from "react";
import { createComponent, EventName } from "@lit/react";
import {
  VuListitem as VuListitemElement,
  VuListitemActivateDetail,
  VuListitemSwipeChangeDetail,
} from "@velkin/ui/list-item";

export const VuListitem = createComponent({
  displayName: "ListItem",
  react: React,
  tagName: "vu-listitem",
  elementClass: VuListitemElement,
  events: {
    onVuActivate: "vu-activate" as EventName<CustomEvent<VuListitemActivateDetail>>,
    onVuSwipeChange: "vu-swipe-change" as EventName<CustomEvent<VuListitemSwipeChangeDetail>>,
  },
});
export type * from "@velkin/ui/list-item";
