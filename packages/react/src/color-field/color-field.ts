import * as React from "react";
import { createComponent, EventName } from "@lit/react";
import {
  VuColorField as VuColorFieldElement,
  VuColorFieldChangeDetail,
  VuColorFieldInvalidDetail,
} from "@velkin/ui/color-field";

const component = createComponent({
  displayName: "ColorField",
  react: React,
  tagName: "vu-color-field",
  elementClass: VuColorFieldElement,
  events: {
    onVuInput: "vu-input" as EventName<CustomEvent<VuColorFieldChangeDetail>>,
    onVuChange: "vu-change" as EventName<CustomEvent<VuColorFieldChangeDetail>>,
    onVuInvalid: "vu-invalid" as EventName<CustomEvent<VuColorFieldInvalidDetail>>,
  },
});

/** Adds the props @lit/react omits because they share a name with a native HTMLElement member. */
export const VuColorField = component as React.ForwardRefExoticComponent<
  React.ComponentPropsWithRef<typeof component> & Partial<Pick<VuColorFieldElement, "ariaLabel">>
>;
export type * from "@velkin/ui/color-field";
