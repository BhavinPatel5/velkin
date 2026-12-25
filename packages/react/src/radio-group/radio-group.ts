import * as React from "react";
import { createComponent, EventName } from "@lit/react";
import {
  VuRadioGroup as VuRadioGroupElement,
  VuRadioGroupChangeDetail,
  VuRadioGroupValidationErrorDetail,
} from "@velkin/ui/radio-group";

const component = createComponent({
  displayName: "RadioGroup",
  react: React,
  tagName: "vu-radio-group",
  elementClass: VuRadioGroupElement,
  events: {
    onVuChange: "vu-change" as EventName<CustomEvent<VuRadioGroupChangeDetail>>,
    onVuInvalid: "vu-invalid" as EventName<CustomEvent<VuRadioGroupValidationErrorDetail>>,
  },
});

/** Adds the props @lit/react omits because they share a name with a native HTMLElement member. */
export const VuRadioGroup = component as React.ForwardRefExoticComponent<
  React.ComponentPropsWithRef<typeof component> &
    Partial<
      Pick<
        VuRadioGroupElement,
        "ariaLabel" | "disabled" | "readonly" | "required" | "requiredMessage"
      >
    >
>;
export type * from "@velkin/ui/radio-group";
