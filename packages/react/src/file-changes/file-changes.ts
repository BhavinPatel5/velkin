import * as React from "react";
import { createComponent, EventName } from "@lit/react";
import { VuFileChanges as VuFileChangesElement, VuFileChangeDetail } from "@velkin/ui/file-changes";

export const VuFileChanges = createComponent({
  displayName: "FileChanges",
  react: React,
  tagName: "vu-file-changes",
  elementClass: VuFileChangesElement,
  events: {
    onVuScopeChange: "vu-scope-change" as EventName<CustomEvent<{ value: string }>>,
    onVuOpen: "vu-open" as EventName<CustomEvent<VuFileChangeDetail>>,
    onVuKeep: "vu-keep" as EventName<CustomEvent<VuFileChangeDetail>>,
    onVuUndo: "vu-undo" as EventName<CustomEvent<VuFileChangeDetail>>,
  },
});
export type * from "@velkin/ui/file-changes";
