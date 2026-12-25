import * as React from "react";
import { createComponent, EventName } from "@lit/react";
import { VuChat as VuChatElement, VuChatLoadOlderDetail } from "@velkin/ui/chat";

const component = createComponent({
  displayName: "Chat",
  react: React,
  tagName: "vu-chat",
  elementClass: VuChatElement,
  events: {
    onVuLoadOlder: "vu-load-older" as EventName<CustomEvent<VuChatLoadOlderDetail>>,
  },
});

/** Adds the props @lit/react omits because they share a name with a native HTMLElement member. */
export const VuChat = component as React.ForwardRefExoticComponent<
  React.ComponentPropsWithRef<typeof component> & Partial<Pick<VuChatElement, "ariaLabel">>
>;
export type * from "@velkin/ui/chat";
