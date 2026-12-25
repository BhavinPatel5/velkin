import * as React from "react";
import { createComponent, EventName } from "@lit/react";
import {
  VuDocumentTabs as VuDocumentTabsElement,
  VuDocumentTabsDetail,
} from "@velkin/ui/document-tabs";

export const VuDocumentTabs = createComponent({
  displayName: "DocumentTabs",
  react: React,
  tagName: "vu-document-tabs",
  elementClass: VuDocumentTabsElement,
  events: {
    onVuChange: "vu-change" as EventName<CustomEvent<VuDocumentTabsDetail>>,
    onVuClose: "vu-close" as EventName<CustomEvent<VuDocumentTabsDetail>>,
  },
});
export type * from "@velkin/ui/document-tabs";
