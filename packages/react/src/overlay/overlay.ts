import * as React from "react";
import { createComponent, EventName } from "@lit/react";
import { VuOverlay as VuOverlayElement, VuOverlayCloseDetail } from "@velkin/ui/overlay";

const component = createComponent({
  displayName: "Overlay",
  react: React,
  tagName: "vu-overlay",
  elementClass: VuOverlayElement,
  events: {
    onVuOpen: "vu-open" as EventName<CustomEvent<void>>,
    onVuAfteropen: "vu-afteropen" as EventName<CustomEvent<void>>,
    onVuClose: "vu-close" as EventName<CustomEvent<VuOverlayCloseDetail>>,
    onVuAfterclose: "vu-afterclose" as EventName<CustomEvent<void>>,
  },
});

/** Adds the props @lit/react omits because they share a name with a native HTMLElement member. */
export const VuOverlay = component as React.ForwardRefExoticComponent<
  React.ComponentPropsWithRef<typeof component> & Partial<Pick<VuOverlayElement, "ariaLabel">>
>;
export type * from "@velkin/ui/overlay";
