import * as React from "react";
import { createComponent, EventName } from "@lit/react";
import {
  VuChatAttachment as VuChatAttachmentElement,
  VuChatAttachmentRemoveDetail,
} from "@velkin/ui/chat-attachment";

export const VuChatAttachment = createComponent({
  displayName: "ChatAttachment",
  react: React,
  tagName: "vu-chat-attachment",
  elementClass: VuChatAttachmentElement,
  events: {
    onVuClose: "vu-close" as EventName<CustomEvent<VuChatAttachmentRemoveDetail>>,
    onVuRetry: "vu-retry" as EventName<CustomEvent<VuChatAttachmentRemoveDetail>>,
  },
});
export type * from "@velkin/ui/chat-attachment";
