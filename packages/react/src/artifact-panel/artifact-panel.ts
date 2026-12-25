import * as React from "react";
import { createComponent, EventName } from "@lit/react";
import {
  VuArtifactPanel as VuArtifactPanelElement,
  VuArtifactVersionDetail,
  VuArtifactViewDetail,
} from "@velkin/ui/artifact-panel";

export const VuArtifactPanel = createComponent({
  displayName: "ArtifactPanel",
  react: React,
  tagName: "vu-artifact-panel",
  elementClass: VuArtifactPanelElement,
  events: {
    onVuVersionChange: "vu-version-change" as EventName<CustomEvent<VuArtifactVersionDetail>>,
    onVuViewChange: "vu-view-change" as EventName<CustomEvent<VuArtifactViewDetail>>,
    onVuRestore: "vu-restore" as EventName<CustomEvent<VuArtifactVersionDetail>>,
    onVuClose: "vu-close" as EventName<CustomEvent<void>>,
  },
});
export type * from "@velkin/ui/artifact-panel";
