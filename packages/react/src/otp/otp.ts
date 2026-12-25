import * as React from "react";
import { createComponent, EventName } from "@lit/react";
import {
  VuOtp as VuOtpElement,
  VuOtpChangeDetail,
  VuOtpClearDetail,
  VuOtpInvalidDetail,
} from "@velkin/ui/otp";

const component = createComponent({
  displayName: "Otp",
  react: React,
  tagName: "vu-otp",
  elementClass: VuOtpElement,
  events: {
    onVuChange: "vu-change" as EventName<CustomEvent<VuOtpChangeDetail>>,
    onVuInvalid: "vu-invalid" as EventName<CustomEvent<VuOtpInvalidDetail>>,
    onVuClear: "vu-clear" as EventName<CustomEvent<VuOtpClearDetail>>,
  },
});

/** Adds the props @lit/react omits because they share a name with a native HTMLElement member. */
export const VuOtp = component as React.ForwardRefExoticComponent<
  React.ComponentPropsWithRef<typeof component> & Partial<Pick<VuOtpElement, "ariaLabel">>
>;
export type * from "@velkin/ui/otp";
