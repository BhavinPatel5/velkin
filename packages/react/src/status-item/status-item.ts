import * as React from "react";
import { createComponent } from "@lit/react";
import { VuStatusItem as VuStatusItemElement } from "@velkin/ui/status-item";

export const VuStatusItem = createComponent({
  displayName: "StatusItem",
  react: React,
  tagName: "vu-status-item",
  elementClass: VuStatusItemElement,
  events: {},
});
export type * from "@velkin/ui/status-item";
