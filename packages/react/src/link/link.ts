import * as React from "react";
import { createComponent } from "@lit/react";
import { VuLink as VuLinkElement } from "@velkin/ui/link";

export const VuLink = createComponent({
  displayName: "Link",
  react: React,
  tagName: "vu-link",
  elementClass: VuLinkElement,
  events: {},
});
export type * from "@velkin/ui/link";
