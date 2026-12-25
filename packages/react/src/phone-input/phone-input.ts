import * as React from "react";
import { createComponent, EventName } from "@lit/react";
import {
  VuPhoneInput as VuPhoneInputElement,
  VuPhoneInputChangeDetail,
  VuPhoneInputInvalidDetail,
} from "@velkin/ui/phone-input";

const component = createComponent({
  displayName: "PhoneInput",
  react: React,
  tagName: "vu-phone-input",
  elementClass: VuPhoneInputElement,
  events: {
    onVuInput: "vu-input" as EventName<CustomEvent<VuPhoneInputChangeDetail>>,
    onVuChange: "vu-change" as EventName<CustomEvent<VuPhoneInputChangeDetail>>,
    onVuInvalid: "vu-invalid" as EventName<CustomEvent<VuPhoneInputInvalidDetail>>,
  },
});

/** Adds the props @lit/react omits because they share a name with a native HTMLElement member. */
export const VuPhoneInput = component as React.ForwardRefExoticComponent<
  React.ComponentPropsWithRef<typeof component> & Partial<Pick<VuPhoneInputElement, "ariaLabel">>
>;
export type * from "@velkin/ui/phone-input";
