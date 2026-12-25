import * as React from "react";
import { createComponent, EventName } from "@lit/react";
import { VuDialog as VuDialogElement, VuDialogCloseDetail } from "@velkin/ui/dialog";

const component = createComponent({
  displayName: "Dialog",
  react: React,
  tagName: "vu-dialog",
  elementClass: VuDialogElement,
  events: {
    onVuClose: "vu-close" as EventName<CustomEvent<VuDialogCloseDetail>>,
    onVuOpen: "vu-open" as EventName<CustomEvent<void>>,
    onVuAfteropen: "vu-afteropen" as EventName<CustomEvent<void>>,
    onVuAfterclose: "vu-afterclose" as EventName<CustomEvent<void>>,
  },
});

/** Adds the props @lit/react omits because they share a name with a native HTMLElement member. */
export const VuDialog = component as React.ForwardRefExoticComponent<
  React.ComponentPropsWithRef<typeof component> & Partial<Pick<VuDialogElement, "ariaLabel">>
>;
export type * from "@velkin/ui/dialog";
