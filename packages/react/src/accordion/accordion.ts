import * as React from "react";
import { createComponent, EventName } from "@lit/react";
import { VuAccordionItemOpenChangeDetail } from "@velkin/ui/accordion-item";
import {
  VuAccordion as VuAccordionElement,
  VuAccordionItemBeforeOpenChangeDetail,
} from "@velkin/ui/accordion";

export const VuAccordion = createComponent({
  displayName: "Accordion",
  react: React,
  tagName: "vu-accordion",
  elementClass: VuAccordionElement,
  events: {
    onVuOpenChange: "vu-open-change" as EventName<CustomEvent<VuAccordionItemOpenChangeDetail>>,
    onVuBeforeOpenChange: "vu-before-open-change" as EventName<
      CustomEvent<VuAccordionItemBeforeOpenChangeDetail>
    >,
  },
});
export type * from "@velkin/ui/accordion";
