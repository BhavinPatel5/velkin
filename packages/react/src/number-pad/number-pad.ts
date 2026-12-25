import * as React from "react";
import { createComponent, EventName } from "@lit/react";
import {
  VuNumberPad as VuNumberPadElement,
  VuNumberPadChangeDetail,
  VuNumberPadCompleteDetail,
  VuNumberPadInvalidDetail,
} from "@velkin/ui/number-pad";

const component = createComponent({
  displayName: "NumberPad",
  react: React,
  tagName: "vu-number-pad",
  elementClass: VuNumberPadElement,
  events: {
    onVuChange: "vu-change" as EventName<CustomEvent<VuNumberPadChangeDetail>>,
    onVuComplete: "vu-complete" as EventName<CustomEvent<VuNumberPadCompleteDetail>>,
    onVuInvalid: "vu-invalid" as EventName<CustomEvent<VuNumberPadInvalidDetail>>,
  },
});

/** Adds the props @lit/react omits because they share a name with a native HTMLElement member. */
export const VuNumberPad = component as React.ForwardRefExoticComponent<
  React.ComponentPropsWithRef<typeof component> & Partial<Pick<VuNumberPadElement, "ariaLabel">>
>;
export type * from "@velkin/ui/number-pad";
