import * as React from "react";
import { createComponent, EventName } from "@lit/react";
import {
  VuRegionSelect as VuRegionSelectElement,
  VuRegionAskDetail,
} from "@velkin/ui/region-select";

export const VuRegionSelect = createComponent({
  displayName: "RegionSelect",
  react: React,
  tagName: "vu-region-select",
  elementClass: VuRegionSelectElement,
  events: {
    onVuRegionAsk: "vu-region-ask" as EventName<CustomEvent<VuRegionAskDetail>>,
    onVuRegionCancel: "vu-region-cancel" as EventName<CustomEvent<void>>,
  },
});
export type * from "@velkin/ui/region-select";
