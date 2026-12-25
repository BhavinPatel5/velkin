import * as React from "react";
import { createComponent } from "@lit/react";
import { VuKbd as VuKbdElement } from "@velkin/ui/kbd";

export const VuKbd = createComponent({
  displayName: "Kbd",
  react: React,
  tagName: "vu-kbd",
  elementClass: VuKbdElement,
  events: {},
});
export type * from "@velkin/ui/kbd";
