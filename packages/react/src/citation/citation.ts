import * as React from "react";
import { createComponent } from "@lit/react";
import { VuCitation as VuCitationElement } from "@velkin/ui/citation";

export const VuCitation = createComponent({
  displayName: "Citation",
  react: React,
  tagName: "vu-citation",
  elementClass: VuCitationElement,
  events: {},
});
export type * from "@velkin/ui/citation";
