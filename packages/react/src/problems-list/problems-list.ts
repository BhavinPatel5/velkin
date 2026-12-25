import * as React from "react";
import { createComponent, EventName } from "@lit/react";
import { VuProblemsList as VuProblemsListElement, VuProblemDetail } from "@velkin/ui/problems-list";

export const VuProblemsList = createComponent({
  displayName: "ProblemsList",
  react: React,
  tagName: "vu-problems-list",
  elementClass: VuProblemsListElement,
  events: {
    onVuOpen: "vu-open" as EventName<CustomEvent<VuProblemDetail>>,
    onVuFix: "vu-fix" as EventName<CustomEvent<VuProblemDetail>>,
  },
});
export type * from "@velkin/ui/problems-list";
