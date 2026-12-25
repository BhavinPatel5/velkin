import * as React from "react";
import { createComponent } from "@lit/react";
import { VuEmptyState as VuEmptyStateElement } from "@velkin/ui/empty-state";

export const VuEmptyState = createComponent({
  displayName: "EmptyState",
  react: React,
  tagName: "vu-empty-state",
  elementClass: VuEmptyStateElement,
  events: {},
});
export type * from "@velkin/ui/empty-state";
