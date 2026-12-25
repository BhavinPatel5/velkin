import * as React from "react";
import { createComponent, EventName } from "@lit/react";
import {
  VuHoverCard as VuHoverCardElement,
  VuHoverCardOpenChangeDetail,
} from "@velkin/ui/hover-card";

export const VuHoverCard = createComponent({
  displayName: "HoverCard",
  react: React,
  tagName: "vu-hover-card",
  elementClass: VuHoverCardElement,
  events: {
    onVuOpen: "vu-open" as EventName<CustomEvent<void>>,
    onVuClose: "vu-close" as EventName<CustomEvent<void>>,
    onVuOpenChange: "vu-open-change" as EventName<CustomEvent<VuHoverCardOpenChangeDetail>>,
  },
});
export type * from "@velkin/ui/hover-card";
