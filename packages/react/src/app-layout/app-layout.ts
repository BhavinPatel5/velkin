import * as React from "react";
import { createComponent, EventName } from "@lit/react";
import {
  VuAppLayout as VuAppLayoutElement,
  VuAppLayoutPanelChangeDetail,
  VuAppLayoutPanelResizeDetail,
} from "@velkin/ui/app-layout";

export const VuAppLayout = createComponent({
  displayName: "AppLayout",
  react: React,
  tagName: "vu-app-layout",
  elementClass: VuAppLayoutElement,
  events: {
    onVuPanelChange: "vu-panel-change" as EventName<CustomEvent<VuAppLayoutPanelChangeDetail>>,
    onVuPanelResize: "vu-panel-resize" as EventName<CustomEvent<VuAppLayoutPanelResizeDetail>>,
  },
});
export type * from "@velkin/ui/app-layout";
