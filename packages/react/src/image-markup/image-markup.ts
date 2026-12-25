import * as React from "react";
import { createComponent, EventName } from "@lit/react";
import { VuImageMarkup as VuImageMarkupElement, VuMarkupDoneDetail } from "@velkin/ui/image-markup";

export const VuImageMarkup = createComponent({
  displayName: "ImageMarkup",
  react: React,
  tagName: "vu-image-markup",
  elementClass: VuImageMarkupElement,
  events: {
    onVuDone: "vu-done" as EventName<CustomEvent<VuMarkupDoneDetail>>,
    onVuCancel: "vu-cancel" as EventName<CustomEvent<void>>,
  },
});
export type * from "@velkin/ui/image-markup";
