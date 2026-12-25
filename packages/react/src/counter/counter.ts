import * as React from "react";
import { createComponent, EventName } from "@lit/react";
import {
  VuCounter as VuCounterElement,
  VuCounterChangeDetail,
  VuCounterClearDetail,
  VuCounterInvalidDetail,
} from "@velkin/ui/counter";

const component = createComponent({
  displayName: "Counter",
  react: React,
  tagName: "vu-counter",
  elementClass: VuCounterElement,
  events: {
    onVuChange: "vu-change" as EventName<CustomEvent<VuCounterChangeDetail>>,
    onVuClear: "vu-clear" as EventName<CustomEvent<VuCounterClearDetail>>,
    onVuInvalid: "vu-invalid" as EventName<CustomEvent<VuCounterInvalidDetail>>,
  },
});

/** Adds the props @lit/react omits because they share a name with a native HTMLElement member. */
export const VuCounter = component as React.ForwardRefExoticComponent<
  React.ComponentPropsWithRef<typeof component> & Partial<Pick<VuCounterElement, "ariaLabel">>
>;
export type * from "@velkin/ui/counter";
