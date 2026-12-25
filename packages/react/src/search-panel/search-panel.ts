import * as React from "react";
import { createComponent, EventName } from "@lit/react";
import {
  VuSearchPanel as VuSearchPanelElement,
  VuSearchDetail,
  VuSearchOpenDetail,
  VuSearchReplaceDetail,
} from "@velkin/ui/search-panel";

export const VuSearchPanel = createComponent({
  displayName: "SearchPanel",
  react: React,
  tagName: "vu-search-panel",
  elementClass: VuSearchPanelElement,
  events: {
    onVuSearch: "vu-search" as EventName<CustomEvent<VuSearchDetail>>,
    onVuOpen: "vu-open" as EventName<CustomEvent<VuSearchOpenDetail>>,
    onVuReplace: "vu-replace" as EventName<CustomEvent<VuSearchReplaceDetail>>,
    onVuReplaceAll: "vu-replace-all" as EventName<CustomEvent<void>>,
  },
});
export type * from "@velkin/ui/search-panel";
