import * as React from "react";
import { createComponent, EventName } from "@lit/react";
import { VuWaveform as VuWaveformElement, VuWaveformSeekDetail } from "@velkin/ui/waveform";

export const VuWaveform = createComponent({
  displayName: "Waveform",
  react: React,
  tagName: "vu-waveform",
  elementClass: VuWaveformElement,
  events: {
    onVuInput: "vu-input" as EventName<CustomEvent<VuWaveformSeekDetail>>,
    onVuSeek: "vu-seek" as EventName<CustomEvent<VuWaveformSeekDetail>>,
  },
});
export type * from "@velkin/ui/waveform";
