import * as React from "react";
import { createComponent, EventName } from "@lit/react";
import {
  VuCheckpoint as VuCheckpointElement,
  VuCheckpointRestoreDetail,
} from "@velkin/ui/checkpoint";

export const VuCheckpoint = createComponent({
  displayName: "Checkpoint",
  react: React,
  tagName: "vu-checkpoint",
  elementClass: VuCheckpointElement,
  events: {
    onVuRedo: "vu-redo" as EventName<CustomEvent<VuCheckpointRestoreDetail>>,
    onVuRestore: "vu-restore" as EventName<CustomEvent<VuCheckpointRestoreDetail>>,
  },
});
export type * from "@velkin/ui/checkpoint";
