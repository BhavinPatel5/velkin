import * as React from "react";
import { createComponent } from "@lit/react";
import { VuFieldset as VuFieldsetElement } from "@velkin/ui/fieldset";

export const VuFieldset = createComponent({
  displayName: "Fieldset",
  react: React,
  tagName: "vu-fieldset",
  elementClass: VuFieldsetElement,
  events: {},
});
export type * from "@velkin/ui/fieldset";
