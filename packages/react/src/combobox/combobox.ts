import * as React from "react";
import { createComponent, EventName } from "@lit/react";
import {
  VuCombobox as VuComboboxElement,
  VuComboboxAddDetail,
  VuComboboxChangeDetail,
  VuComboboxInputDetail,
  VuComboboxInvalidDetail,
} from "@velkin/ui/combobox";

const component = createComponent({
  displayName: "Combobox",
  react: React,
  tagName: "vu-combobox",
  elementClass: VuComboboxElement,
  events: {
    onVuChange: "vu-change" as EventName<CustomEvent<VuComboboxChangeDetail>>,
    onVuInput: "vu-input" as EventName<CustomEvent<VuComboboxInputDetail>>,
    onVuInvalid: "vu-invalid" as EventName<CustomEvent<VuComboboxInvalidDetail>>,
    onVuAdd: "vu-add" as EventName<CustomEvent<VuComboboxAddDetail>>,
  },
});

/** Adds the props @lit/react omits because they share a name with a native HTMLElement member. */
export const VuCombobox = component as React.ForwardRefExoticComponent<
  React.ComponentPropsWithRef<typeof component> &
    Partial<
      Pick<
        VuComboboxElement,
        "disabled" | "required" | "requiredMessage" | "ariaLabel" | "readonly"
      >
    >
>;
export type * from "@velkin/ui/combobox";
