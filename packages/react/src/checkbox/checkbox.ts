import * as React from "react";
import { createComponent, EventName } from "@lit/react";
import {
  VuCheckbox as VuCheckboxElement,
  VuCheckboxChangeDetail,
  VuCheckboxValidationErrorDetail,
  VuCheckboxValueClearedDetail,
} from "@velkin/ui/checkbox";

const component = createComponent({
  displayName: "Checkbox",
  react: React,
  tagName: "vu-checkbox",
  elementClass: VuCheckboxElement,
  events: {
    onVuChange: "vu-change" as EventName<CustomEvent<VuCheckboxChangeDetail>>,
    onVuInvalid: "vu-invalid" as EventName<CustomEvent<VuCheckboxValidationErrorDetail>>,
    onVuClear: "vu-clear" as EventName<CustomEvent<VuCheckboxValueClearedDetail>>,
  },
});

/** Adds the props @lit/react omits because they share a name with a native HTMLElement member. */
export const VuCheckbox = component as React.ForwardRefExoticComponent<
  React.ComponentPropsWithRef<typeof component> & Partial<Pick<VuCheckboxElement, "ariaLabel">>
>;
export type * from "@velkin/ui/checkbox";
