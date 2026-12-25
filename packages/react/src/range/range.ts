import * as React from "react";
import { createComponent, EventName } from "@lit/react";
import {
  VuRange as VuRangeElement,
  VuRangeChangeDetail,
  VuRangeClearDetail,
  VuRangeInvalidDetail,
} from "@velkin/ui/range";

const component = createComponent({
  displayName: "Range",
  react: React,
  tagName: "vu-range",
  elementClass: VuRangeElement,
  events: {
    onVuChange: "vu-change" as EventName<CustomEvent<VuRangeChangeDetail>>,
    onVuInvalid: "vu-invalid" as EventName<CustomEvent<VuRangeInvalidDetail>>,
    onVuClear: "vu-clear" as EventName<CustomEvent<VuRangeClearDetail>>,
  },
});

/** Adds the props @lit/react omits because they share a name with a native HTMLElement member. */
export const VuRange = component as React.ForwardRefExoticComponent<
  React.ComponentPropsWithRef<typeof component> &
    Partial<Pick<VuRangeElement, "prefix" | "ariaLabel">>
>;
export type * from "@velkin/ui/range";
