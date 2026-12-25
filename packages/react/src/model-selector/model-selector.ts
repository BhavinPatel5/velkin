import * as React from "react";
import { createComponent, EventName } from "@lit/react";
import {
  VuModelSelector as VuModelSelectorElement,
  VuModelSelectorChangeDetail,
} from "@velkin/ui/model-selector";

export const VuModelSelector = createComponent({
  displayName: "ModelSelector",
  react: React,
  tagName: "vu-model-selector",
  elementClass: VuModelSelectorElement,
  events: {
    onVuChange: "vu-change" as EventName<CustomEvent<VuModelSelectorChangeDetail>>,
    onVuEffortChange: "vu-effort-change" as EventName<CustomEvent<VuModelSelectorChangeDetail>>,
  },
});
export type * from "@velkin/ui/model-selector";
