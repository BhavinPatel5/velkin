import * as React from "react";
import { createComponent } from "@lit/react";
import { VuChatConversations as VuChatConversationsElement } from "@velkin/ui/chat-conversations";

const component = createComponent({
  displayName: "ChatConversations",
  react: React,
  tagName: "vu-chat-conversations",
  elementClass: VuChatConversationsElement,
  events: {},
});

/** Adds the props @lit/react omits because they share a name with a native HTMLElement member. */
export const VuChatConversations = component as React.ForwardRefExoticComponent<
  React.ComponentPropsWithRef<typeof component> &
    Partial<Pick<VuChatConversationsElement, "ariaLabel">>
>;
export type * from "@velkin/ui/chat-conversations";
