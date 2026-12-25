import * as React from "react";
import { createComponent, EventName } from "@lit/react";
import { VuModePicker as VuModePickerElement, VuModeChangeDetail } from "@velkin/ui/mode-picker";

export const VuModePicker = createComponent({
  displayName: "ModePicker",
  react: React,
  tagName: "vu-mode-picker",
  elementClass: VuModePickerElement,
  events: {
    onVuChange: "vu-change" as EventName<CustomEvent<VuModeChangeDetail>>,
  },
});
export type * from "@velkin/ui/mode-picker";
