import * as React from "react";
import { createComponent, EventName } from "@lit/react";
import { VuCodeDiff as VuCodeDiffElement, VuCodeDiffChangeDetail } from "@velkin/ui/code-diff";

export const VuCodeDiff = createComponent({
  displayName: "CodeDiff",
  react: React,
  tagName: "vu-code-diff",
  elementClass: VuCodeDiffElement,
  events: {
    onVuChange: "vu-change" as EventName<CustomEvent<VuCodeDiffChangeDetail>>,
  },
});
export type * from "@velkin/ui/code-diff";
