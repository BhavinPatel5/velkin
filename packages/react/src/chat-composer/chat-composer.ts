import * as React from "react";
import { createComponent, EventName } from "@lit/react";
import {
  VuChatComposer as VuChatComposerElement,
  VuChatComposerChangeDetail,
  VuChatComposerCommandDetail,
  VuChatComposerContextDetail,
  VuChatSubmitDetail,
} from "@velkin/ui/chat-composer";

export const VuChatComposer = createComponent({
  displayName: "ChatComposer",
  react: React,
  tagName: "vu-chat-composer",
  elementClass: VuChatComposerElement,
  events: {
    onVuChange: "vu-change" as EventName<CustomEvent<VuChatComposerChangeDetail>>,
    onVuSubmit: "vu-submit" as EventName<CustomEvent<VuChatSubmitDetail>>,
    onVuStop: "vu-stop" as EventName<CustomEvent<Record<string, never>>>,
    onVuContextChange: "vu-context-change" as EventName<CustomEvent<VuChatComposerContextDetail>>,
    onVuCommand: "vu-command" as EventName<CustomEvent<VuChatComposerCommandDetail>>,
    onVuClear: "vu-clear" as EventName<CustomEvent<Record<string, never>>>,
  },
});
export type * from "@velkin/ui/chat-composer";
