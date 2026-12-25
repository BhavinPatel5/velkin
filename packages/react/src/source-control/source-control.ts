import * as React from "react";
import { createComponent, EventName } from "@lit/react";
import {
  VuSourceControl as VuSourceControlElement,
  VuScmCommitDetail,
  VuScmFileDetail,
} from "@velkin/ui/source-control";

export const VuSourceControl = createComponent({
  displayName: "SourceControl",
  react: React,
  tagName: "vu-source-control",
  elementClass: VuSourceControlElement,
  events: {
    onVuCommit: "vu-commit" as EventName<CustomEvent<VuScmCommitDetail>>,
    onVuGenerate: "vu-generate" as EventName<CustomEvent<void>>,
    onVuStage: "vu-stage" as EventName<CustomEvent<VuScmFileDetail>>,
    onVuUnstage: "vu-unstage" as EventName<CustomEvent<VuScmFileDetail>>,
    onVuOpen: "vu-open" as EventName<CustomEvent<VuScmFileDetail>>,
    onVuBranch: "vu-branch" as EventName<CustomEvent<void>>,
    onVuSync: "vu-sync" as EventName<CustomEvent<void>>,
  },
});
export type * from "@velkin/ui/source-control";
