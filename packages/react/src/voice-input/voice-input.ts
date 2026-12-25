import * as React from "react";
import { createComponent, EventName } from "@lit/react";
import { VuVoiceInput as VuVoiceInputElement } from "@velkin/ui/voice-input";

export const VuVoiceInput = createComponent({
  displayName: "VoiceInput",
  react: React,
  tagName: "vu-voice-input",
  elementClass: VuVoiceInputElement,
  events: {
    onVuStart: "vu-start" as EventName<CustomEvent<void>>,
    onVuStop: "vu-stop" as EventName<CustomEvent<void>>,
    onVuCancel: "vu-cancel" as EventName<CustomEvent<void>>,
  },
});
export type * from "@velkin/ui/voice-input";
