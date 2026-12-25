import * as React from "react";
import { createComponent, EventName } from "@lit/react";
import { VuImage as VuImageElement, VuImageLoadDetail } from "@velkin/ui/image";

export const VuImage = createComponent({
  displayName: "Image",
  react: React,
  tagName: "vu-image",
  elementClass: VuImageElement,
  events: {
    onVuLoad: "vu-load" as EventName<CustomEvent<VuImageLoadDetail>>,
    onVuError: "vu-error" as EventName<CustomEvent<VuImageLoadDetail>>,
  },
});
export type * from "@velkin/ui/image";
