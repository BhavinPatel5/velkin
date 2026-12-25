import * as React from "react";
import { createComponent, EventName } from "@lit/react";
import {
  VuCheckboxGroup as VuCheckboxGroupElement,
  VuCheckboxGroupChangeDetail,
  VuCheckboxGroupValidationErrorDetail,
} from "@velkin/ui/checkbox-group";

const component = createComponent({
  displayName: "CheckboxGroup",
  react: React,
  tagName: "vu-checkbox-group",
  elementClass: VuCheckboxGroupElement,
  events: {
    onVuChange: "vu-change" as EventName<CustomEvent<VuCheckboxGroupChangeDetail>>,
    onVuInvalid: "vu-invalid" as EventName<CustomEvent<VuCheckboxGroupValidationErrorDetail>>,
  },
});

/** Adds the props @lit/react omits because they share a name with a native HTMLElement member. */
export const VuCheckboxGroup = component as React.ForwardRefExoticComponent<
  React.ComponentPropsWithRef<typeof component> &
    Partial<
      Pick<
        VuCheckboxGroupElement,
        "ariaLabel" | "disabled" | "readonly" | "required" | "requiredMessage"
      >
    >
>;
export type * from "@velkin/ui/checkbox-group";
