import * as React from "react";
import { createComponent, EventName } from "@lit/react";
import {
  VuComposerMenu as VuComposerMenuElement,
  VuComposerActionDetail,
  VuComposerMenuChangeDetail,
} from "@velkin/ui/composer-menu";

export const VuComposerMenu = createComponent({
  displayName: "ComposerMenu",
  react: React,
  tagName: "vu-composer-menu",
  elementClass: VuComposerMenuElement,
  events: {
    onVuAction: "vu-action" as EventName<CustomEvent<VuComposerActionDetail>>,
    onVuMenuChange: "vu-menu-change" as EventName<CustomEvent<VuComposerMenuChangeDetail>>,
  },
});
export type * from "@velkin/ui/composer-menu";
