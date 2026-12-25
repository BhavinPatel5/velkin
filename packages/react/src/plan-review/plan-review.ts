import * as React from "react";
import { createComponent, EventName } from "@lit/react";
import {
  VuPlanReview as VuPlanReviewElement,
  VuPlanReviseDetail,
  VuPlanStepsDetail,
} from "@velkin/ui/plan-review";

export const VuPlanReview = createComponent({
  displayName: "PlanReview",
  react: React,
  tagName: "vu-plan-review",
  elementClass: VuPlanReviewElement,
  events: {
    onVuApprove: "vu-approve" as EventName<CustomEvent<VuPlanStepsDetail>>,
    onVuRevise: "vu-revise" as EventName<CustomEvent<VuPlanReviseDetail>>,
    onVuChange: "vu-change" as EventName<CustomEvent<VuPlanStepsDetail>>,
  },
});
export type * from "@velkin/ui/plan-review";
