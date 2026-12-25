import * as React from "react";
import { createComponent, EventName } from "@lit/react";
import {
  VuMicSelector as VuMicSelectorElement,
  VuMicSelectorChangeDetail,
  VuMicSelectorMuteChangeDetail,
  VuMicSelectorStateChangeDetail,
  VuMicSelectorStreamDetail,
} from "@velkin/ui/mic-selector";

export const VuMicSelector = createComponent({
  displayName: "MicSelector",
  react: React,
  tagName: "vu-mic-selector",
  elementClass: VuMicSelectorElement,
  events: {
    onVuChange: "vu-change" as EventName<CustomEvent<VuMicSelectorChangeDetail>>,
    onVuStream: "vu-stream" as EventName<CustomEvent<VuMicSelectorStreamDetail>>,
    onVuMuteChange: "vu-mute-change" as EventName<CustomEvent<VuMicSelectorMuteChangeDetail>>,
    onVuStateChange: "vu-state-change" as EventName<CustomEvent<VuMicSelectorStateChangeDetail>>,
  },
});
export type * from "@velkin/ui/mic-selector";
