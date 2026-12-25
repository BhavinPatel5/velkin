import * as React from "react";
import { createComponent, EventName } from "@lit/react";
import {
  VuCommandPalette as VuCommandPaletteElement,
  VuCommandPaletteOpenDetail,
  VuCommandSelectDetail,
} from "@velkin/ui/command-palette";

export const VuCommandPalette = createComponent({
  displayName: "CommandPalette",
  react: React,
  tagName: "vu-command-palette",
  elementClass: VuCommandPaletteElement,
  events: {
    onVuSelect: "vu-select" as EventName<CustomEvent<VuCommandSelectDetail>>,
    onVuOpenChange: "vu-open-change" as EventName<CustomEvent<VuCommandPaletteOpenDetail>>,
  },
});
export type * from "@velkin/ui/command-palette";
