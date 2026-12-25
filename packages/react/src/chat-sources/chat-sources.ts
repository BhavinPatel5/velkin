import * as React from "react";
import { createComponent, EventName } from "@lit/react";
import {
  VuChatSources as VuChatSourcesElement,
  VuChatOpenChangeDetail,
} from "@velkin/ui/chat-sources";

export const VuChatSources = createComponent({
  displayName: "ChatSources",
  react: React,
  tagName: "vu-chat-sources",
  elementClass: VuChatSourcesElement,
  events: {
    onVuOpenChange: "vu-open-change" as EventName<CustomEvent<VuChatOpenChangeDetail>>,
  },
});
export type * from "@velkin/ui/chat-sources";
