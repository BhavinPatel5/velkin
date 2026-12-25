import * as React from "react";
import { createComponent, EventName } from "@lit/react";
import {
  VuRadio as VuRadioElement,
  VuRadioChangeDetail,
  VuRadioValidationErrorDetail,
  VuRadioValueClearedDetail,
} from "@velkin/ui/radio";

const component = createComponent({
  displayName: "Radio",
  react: React,
  tagName: "vu-radio",
  elementClass: VuRadioElement,
  events: {
    onVuChange: "vu-change" as EventName<CustomEvent<VuRadioChangeDetail>>,
    onVuInvalid: "vu-invalid" as EventName<CustomEvent<VuRadioValidationErrorDetail>>,
    onVuClear: "vu-clear" as EventName<CustomEvent<VuRadioValueClearedDetail>>,
  },
});

/** Adds the props @lit/react omits because they share a name with a native HTMLElement member. */
export const VuRadio = component as React.ForwardRefExoticComponent<
  React.ComponentPropsWithRef<typeof component> & Partial<Pick<VuRadioElement, "ariaLabel">>
>;
export type * from "@velkin/ui/radio";
