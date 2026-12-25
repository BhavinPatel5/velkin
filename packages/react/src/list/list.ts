import * as React from "react";
import { createComponent, EventName } from "@lit/react";
import { VuList as VuListElement, VuListChangeDetail } from "@velkin/ui/list";

const component = createComponent({
  displayName: "List",
  react: React,
  tagName: "vu-list",
  elementClass: VuListElement,
  events: {
    onVuChange: "vu-change" as EventName<CustomEvent<VuListChangeDetail>>,
  },
});

/** Adds the props @lit/react omits because they share a name with a native HTMLElement member. */
export const VuList = component as React.ForwardRefExoticComponent<
  React.ComponentPropsWithRef<typeof component> &
    Partial<Pick<VuListElement, "autofocus" | "ariaLabel">>
>;
export type * from "@velkin/ui/list";
