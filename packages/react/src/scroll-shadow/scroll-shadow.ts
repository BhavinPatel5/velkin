import * as React from "react";
import { createComponent } from "@lit/react";
import { VuScrollShadow as VuScrollShadowElement } from "@velkin/ui/scroll-shadow";

export const VuScrollShadow = createComponent({
  displayName: "ScrollShadow",
  react: React,
  tagName: "vu-scroll-shadow",
  elementClass: VuScrollShadowElement,
  events: {},
});
export type * from "@velkin/ui/scroll-shadow";
