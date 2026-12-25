import * as React from "react";
import { createComponent, EventName } from "@lit/react";
import { VuChip as VuChipElement, VuChipChangeDetail, VuChipCloseDetail } from "@velkin/ui/chip";

const component = createComponent({
  displayName: "Chip",
  react: React,
  tagName: "vu-chip",
  elementClass: VuChipElement,
  events: {
    onVuClose: "vu-close" as EventName<CustomEvent<VuChipCloseDetail>>,
    onVuChange: "vu-change" as EventName<CustomEvent<VuChipChangeDetail>>,
  },
});

/** Adds the props @lit/react omits because they share a name with a native HTMLElement member. */
export const VuChip = component as React.ForwardRefExoticComponent<
  React.ComponentPropsWithRef<typeof component> & Partial<Pick<VuChipElement, "ariaLabel">>
>;
export type * from "@velkin/ui/chip";
