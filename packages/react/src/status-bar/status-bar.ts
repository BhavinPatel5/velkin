import * as React from "react";
import { createComponent } from "@lit/react";
import { VuStatusBar as VuStatusBarElement } from "@velkin/ui/status-bar";

export const VuStatusBar = createComponent({
  displayName: "StatusBar",
  react: React,
  tagName: "vu-status-bar",
  elementClass: VuStatusBarElement,
  events: {},
});
export type * from "@velkin/ui/status-bar";
