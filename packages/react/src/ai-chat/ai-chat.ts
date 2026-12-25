import * as React from "react";
import { createComponent, EventName } from "@lit/react";
import { VuAiChat as VuAiChatElement, VuChatLoadOlderDetail } from "@velkin/ui/ai-chat";

const component = createComponent({
  displayName: "AiChat",
  react: React,
  tagName: "vu-ai-chat",
  elementClass: VuAiChatElement,
  events: {
    onVuStop: "vu-stop" as EventName<CustomEvent<Record<string, never>>>,
    onVuRegenerate: "vu-regenerate" as EventName<CustomEvent<Record<string, never>>>,
    onVuLoadOlder: "vu-load-older" as EventName<CustomEvent<VuChatLoadOlderDetail>>,
  },
});

/** Adds the props @lit/react omits because they share a name with a native HTMLElement member. */
export const VuAiChat = component as React.ForwardRefExoticComponent<
  React.ComponentPropsWithRef<typeof component> & Partial<Pick<VuAiChatElement, "ariaLabel">>
>;
export type * from "@velkin/ui/ai-chat";
