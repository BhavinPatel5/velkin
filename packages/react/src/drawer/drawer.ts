import * as React from "react";
import { createComponent, EventName } from "@lit/react";
import {
  VuDrawer as VuDrawerElement,
  VuDrawerCloseDetail,
  VuDrawerSnapChangeDetail,
} from "@velkin/ui/drawer";

const component = createComponent({
  displayName: "Drawer",
  react: React,
  tagName: "vu-drawer",
  elementClass: VuDrawerElement,
  events: {
    onVuClose: "vu-close" as EventName<CustomEvent<VuDrawerCloseDetail>>,
    onVuSnapChange: "vu-snap-change" as EventName<CustomEvent<VuDrawerSnapChangeDetail>>,
    onVuOpen: "vu-open" as EventName<CustomEvent<void>>,
    onVuAfteropen: "vu-afteropen" as EventName<CustomEvent<void>>,
    onVuAfterclose: "vu-afterclose" as EventName<CustomEvent<void>>,
  },
});

/** Adds the props @lit/react omits because they share a name with a native HTMLElement member. */
export const VuDrawer = component as React.ForwardRefExoticComponent<
  React.ComponentPropsWithRef<typeof component> & Partial<Pick<VuDrawerElement, "ariaLabel">>
>;
export type * from "@velkin/ui/drawer";
