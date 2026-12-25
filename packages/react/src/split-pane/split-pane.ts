import * as React from "react";
import { createComponent, EventName } from "@lit/react";
import {
  VuSplitPane as VuSplitPaneElement,
  VuSplitPaneCollapseDetail,
  VuSplitPaneResizeDetail,
} from "@velkin/ui/split-pane";

export const VuSplitPane = createComponent({
  displayName: "SplitPane",
  react: React,
  tagName: "vu-split-pane",
  elementClass: VuSplitPaneElement,
  events: {
    onVuResize: "vu-resize" as EventName<CustomEvent<VuSplitPaneResizeDetail>>,
    onVuCollapseChange: "vu-collapse-change" as EventName<CustomEvent<VuSplitPaneCollapseDetail>>,
  },
});
export type * from "@velkin/ui/split-pane";
