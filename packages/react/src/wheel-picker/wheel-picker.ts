import * as React from "react";
import { createComponent, EventName } from "@lit/react";
import {
  VuWheelPicker as VuWheelPickerElement,
  VuWheelPickerChangeDetail,
  VuWheelPickerValidationErrorDetail,
} from "@velkin/ui/wheel-picker";

const component = createComponent({
  displayName: "WheelPicker",
  react: React,
  tagName: "vu-wheel-picker",
  elementClass: VuWheelPickerElement,
  events: {
    onVuChange: "vu-change" as EventName<CustomEvent<VuWheelPickerChangeDetail>>,
    onVuInvalid: "vu-invalid" as EventName<CustomEvent<VuWheelPickerValidationErrorDetail>>,
  },
});

/** Adds the props @lit/react omits because they share a name with a native HTMLElement member. */
export const VuWheelPicker = component as React.ForwardRefExoticComponent<
  React.ComponentPropsWithRef<typeof component> & Partial<Pick<VuWheelPickerElement, "ariaLabel">>
>;
export type * from "@velkin/ui/wheel-picker";
