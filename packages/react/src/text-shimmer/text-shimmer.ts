import * as React from "react";
import { createComponent } from "@lit/react";
import { VuTextShimmer as VuTextShimmerElement } from "@velkin/ui/text-shimmer";

export const VuTextShimmer = createComponent({
  displayName: "TextShimmer",
  react: React,
  tagName: "vu-text-shimmer",
  elementClass: VuTextShimmerElement,
  events: {},
});
export type * from "@velkin/ui/text-shimmer";
