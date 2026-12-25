import * as React from "react";
import { createComponent } from "@lit/react";
import { VuVoiceVisualizer as VuVoiceVisualizerElement } from "@velkin/ui/voice-visualizer";

export const VuVoiceVisualizer = createComponent({
  displayName: "VoiceVisualizer",
  react: React,
  tagName: "vu-voice-visualizer",
  elementClass: VuVoiceVisualizerElement,
  events: {},
});
export type * from "@velkin/ui/voice-visualizer";
