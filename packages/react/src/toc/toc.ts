import * as React from "react";
import { createComponent, EventName } from "@lit/react";
import { VuToc as VuTocElement, VuTocActivateDetail, VuTocChangeDetail } from "@velkin/ui/toc";

export const VuToc = createComponent({
  displayName: "Toc",
  react: React,
  tagName: "vu-toc",
  elementClass: VuTocElement,
  events: {
    onVuChange: "vu-change" as EventName<CustomEvent<VuTocChangeDetail>>,
    onVuActivate: "vu-activate" as EventName<CustomEvent<VuTocActivateDetail>>,
  },
});
export type * from "@velkin/ui/toc";
