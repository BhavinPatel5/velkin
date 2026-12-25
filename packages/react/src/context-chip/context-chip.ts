import * as React from "react";
import { createComponent, EventName } from "@lit/react";
import {
  VuContextChip as VuContextChipElement,
  VuContextChipRemoveDetail,
} from "@velkin/ui/context-chip";

export const VuContextChip = createComponent({
  displayName: "ContextChip",
  react: React,
  tagName: "vu-context-chip",
  elementClass: VuContextChipElement,
  events: {
    onVuClose: "vu-close" as EventName<CustomEvent<VuContextChipRemoveDetail>>,
  },
});
export type * from "@velkin/ui/context-chip";
