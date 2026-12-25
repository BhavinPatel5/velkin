/** One step of a proposed plan. */
export type VuPlanStep = { id?: string; title: string; detail?: string };

/** Plan state. */
export type VuPlanReviewStatus = "proposed" | "approved" | "revising" | "rejected";

/** `vu-approve` / `vu-change` detail. */
export type VuPlanStepsDetail = { steps: VuPlanStep[] };

/** `vu-revise` detail: the requested changes and the plan as edited. */
export type VuPlanReviseDetail = { feedback: string; steps: VuPlanStep[] };
