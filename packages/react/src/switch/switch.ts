import * as React from "react";
import { createComponent, EventName } from "@lit/react";
import {
  VuSwitch as VuSwitchElement,
  VuSwitchChangeDetail,
  VuSwitchValidationErrorDetail,
  VuSwitchValueClearedDetail,
} from "@velkin/ui/switch";

const component = createComponent({
  displayName: "Switch",
  react: React,
  tagName: "vu-switch",
  elementClass: VuSwitchElement,
  events: {
    onVuChange: "vu-change" as EventName<CustomEvent<VuSwitchChangeDetail>>,
    onVuInvalid: "vu-invalid" as EventName<CustomEvent<VuSwitchValidationErrorDetail>>,
    onVuClear: "vu-clear" as EventName<CustomEvent<VuSwitchValueClearedDetail>>,
  },
});

/** Adds the props @lit/react omits because they share a name with a native HTMLElement member. */
export const VuSwitch = component as React.ForwardRefExoticComponent<
  React.ComponentPropsWithRef<typeof component> & Partial<Pick<VuSwitchElement, "ariaLabel">>
>;
export type * from "@velkin/ui/switch";
