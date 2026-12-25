import * as React from "react";
import { createComponent, EventName } from "@lit/react";
import {
  VuPromptNavigator as VuPromptNavigatorElement,
  VuPromptNavigateDetail,
} from "@velkin/ui/prompt-navigator";

export const VuPromptNavigator = createComponent({
  displayName: "PromptNavigator",
  react: React,
  tagName: "vu-prompt-navigator",
  elementClass: VuPromptNavigatorElement,
  events: {
    onVuNavigate: "vu-navigate" as EventName<CustomEvent<VuPromptNavigateDetail>>,
  },
});
export type * from "@velkin/ui/prompt-navigator";
