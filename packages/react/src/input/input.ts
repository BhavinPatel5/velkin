import * as React from "react";
import { createComponent, EventName } from "@lit/react";
import {
  VuInput as VuInputElement,
  VuInputChangeDetail,
  VuInputClearDetail,
  VuInputFileDetail,
  VuInputInvalidDetail,
} from "@velkin/ui/input";

const component = createComponent({
  displayName: "Input",
  react: React,
  tagName: "vu-input",
  elementClass: VuInputElement,
  events: {
    onVuChange: "vu-change" as EventName<CustomEvent<VuInputChangeDetail>>,
    onVuClear: "vu-clear" as EventName<CustomEvent<VuInputClearDetail>>,
    onVuInvalid: "vu-invalid" as EventName<CustomEvent<VuInputInvalidDetail>>,
    onVuFile: "vu-file" as EventName<CustomEvent<VuInputFileDetail>>,
  },
});

/** Adds the props @lit/react omits because they share a name with a native HTMLElement member. */
export const VuInput = component as React.ForwardRefExoticComponent<
  React.ComponentPropsWithRef<typeof component> &
    Partial<
      Pick<
        VuInputElement,
        "required" | "autocapitalize" | "spellcheck" | "dir" | "autofocus" | "ariaLabel"
      >
    >
>;
export type * from "@velkin/ui/input";
