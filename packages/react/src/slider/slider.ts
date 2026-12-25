import * as React from "react";
import { createComponent, EventName } from "@lit/react";
import {
  VuSlider as VuSliderElement,
  VuSliderChangeDetail,
  VuSliderClearDetail,
  VuSliderInvalidDetail,
} from "@velkin/ui/slider";

const component = createComponent({
  displayName: "Slider",
  react: React,
  tagName: "vu-slider",
  elementClass: VuSliderElement,
  events: {
    onVuChange: "vu-change" as EventName<CustomEvent<VuSliderChangeDetail>>,
    onVuInvalid: "vu-invalid" as EventName<CustomEvent<VuSliderInvalidDetail>>,
    onVuClear: "vu-clear" as EventName<CustomEvent<VuSliderClearDetail>>,
  },
});

/** Adds the props @lit/react omits because they share a name with a native HTMLElement member. */
export const VuSlider = component as React.ForwardRefExoticComponent<
  React.ComponentPropsWithRef<typeof component> &
    Partial<Pick<VuSliderElement, "prefix" | "ariaLabel">>
>;
export type * from "@velkin/ui/slider";
