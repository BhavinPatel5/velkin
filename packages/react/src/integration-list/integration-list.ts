import * as React from "react";
import { createComponent, EventName } from "@lit/react";
import {
  VuIntegrationList as VuIntegrationListElement,
  VuIntegrationDetail,
  VuIntegrationToggleDetail,
} from "@velkin/ui/integration-list";

export const VuIntegrationList = createComponent({
  displayName: "IntegrationList",
  react: React,
  tagName: "vu-integration-list",
  elementClass: VuIntegrationListElement,
  events: {
    onVuToggle: "vu-toggle" as EventName<CustomEvent<VuIntegrationToggleDetail>>,
    onVuSignIn: "vu-sign-in" as EventName<CustomEvent<VuIntegrationDetail>>,
    onVuRetry: "vu-retry" as EventName<CustomEvent<VuIntegrationDetail>>,
    onVuEdit: "vu-edit" as EventName<CustomEvent<VuIntegrationDetail>>,
    onVuRemove: "vu-remove" as EventName<CustomEvent<VuIntegrationDetail>>,
    onVuAdd: "vu-add" as EventName<CustomEvent<void>>,
  },
});
export type * from "@velkin/ui/integration-list";
