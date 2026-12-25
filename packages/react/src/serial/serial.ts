import * as React from "react";
import { createComponent, EventName } from "@lit/react";
import {
  VuSerial as VuSerialElement,
  VuSerialChangeDetail,
  VuSerialClearDetail,
  VuSerialInvalidDetail,
} from "@velkin/ui/serial";

const component = createComponent({
  displayName: "Serial",
  react: React,
  tagName: "vu-serial",
  elementClass: VuSerialElement,
  events: {
    onVuChange: "vu-change" as EventName<CustomEvent<VuSerialChangeDetail>>,
    onVuInvalid: "vu-invalid" as EventName<CustomEvent<VuSerialInvalidDetail>>,
    onVuClear: "vu-clear" as EventName<CustomEvent<VuSerialClearDetail>>,
  },
});

/** Adds the props @lit/react omits because they share a name with a native HTMLElement member. */
export const VuSerial = component as React.ForwardRefExoticComponent<
  React.ComponentPropsWithRef<typeof component> & Partial<Pick<VuSerialElement, "ariaLabel">>
>;
export type * from "@velkin/ui/serial";
