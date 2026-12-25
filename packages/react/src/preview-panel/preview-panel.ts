import * as React from "react";
import { createComponent, EventName } from "@lit/react";
import {
  VuPreviewPanel as VuPreviewPanelElement,
  VuPreviewDeviceDetail,
  VuPreviewNavigateDetail,
} from "@velkin/ui/preview-panel";

export const VuPreviewPanel = createComponent({
  displayName: "PreviewPanel",
  react: React,
  tagName: "vu-preview-panel",
  elementClass: VuPreviewPanelElement,
  events: {
    onVuNavigate: "vu-navigate" as EventName<CustomEvent<VuPreviewNavigateDetail>>,
    onVuReload: "vu-reload" as EventName<CustomEvent<void>>,
    onVuBack: "vu-back" as EventName<CustomEvent<void>>,
    onVuForward: "vu-forward" as EventName<CustomEvent<void>>,
    onVuDeviceChange: "vu-device-change" as EventName<CustomEvent<VuPreviewDeviceDetail>>,
  },
});
export type * from "@velkin/ui/preview-panel";
