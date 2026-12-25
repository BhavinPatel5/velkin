import * as React from "react";
import { createComponent } from "@lit/react";
import { VuToolbar as VuToolbarElement } from "@velkin/ui/toolbar";

export const VuToolbar = createComponent({
  displayName: "Toolbar",
  react: React,
  tagName: "vu-toolbar",
  elementClass: VuToolbarElement,
  events: {},
});
export type * from "@velkin/ui/toolbar";
