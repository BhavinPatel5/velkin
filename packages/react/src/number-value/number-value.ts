import * as React from "react";
import { createComponent } from "@lit/react";
import { VuNumberValue as VuNumberValueElement } from "@velkin/ui/number-value";

export const VuNumberValue = createComponent({
  displayName: "NumberValue",
  react: React,
  tagName: "vu-number-value",
  elementClass: VuNumberValueElement,
  events: {},
});
export type * from "@velkin/ui/number-value";
