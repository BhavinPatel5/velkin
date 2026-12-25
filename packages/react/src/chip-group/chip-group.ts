import * as React from "react";
import { createComponent, EventName } from "@lit/react";
import {
  VuChipGroup as VuChipGroupElement,
  VuChipGroupChangeDetail,
  VuChipGroupRemoveDetail,
  VuChipGroupValidationErrorDetail,
} from "@velkin/ui/chip-group";

const component = createComponent({
  displayName: "ChipGroup",
  react: React,
  tagName: "vu-chip-group",
  elementClass: VuChipGroupElement,
  events: {
    onVuChange: "vu-change" as EventName<CustomEvent<VuChipGroupChangeDetail>>,
    onVuRemove: "vu-remove" as EventName<CustomEvent<VuChipGroupRemoveDetail>>,
    onVuInvalid: "vu-invalid" as EventName<CustomEvent<VuChipGroupValidationErrorDetail>>,
  },
});

/** Adds the props @lit/react omits because they share a name with a native HTMLElement member. */
export const VuChipGroup = component as React.ForwardRefExoticComponent<
  React.ComponentPropsWithRef<typeof component> & Partial<Pick<VuChipGroupElement, "ariaLabel">>
>;
export type * from "@velkin/ui/chip-group";
