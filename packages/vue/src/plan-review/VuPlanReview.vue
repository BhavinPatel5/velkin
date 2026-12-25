<script lang="ts">
export type {
  VuPlanReviewStatus,
  VuPlanReviseDetail,
  VuPlanStep,
  VuPlanStepsDetail,
} from "@velkin/ui/plan-review";
</script>
<script setup lang="ts">
import { h, useSlots, reactive, useAttrs } from "vue";
import { assignSlotNodes, Slots } from "@lit-labs/vue-utils/wrapper-utils.js";
import "@velkin/ui/plan-review";
import {
  VuPlanReviewStatus,
  VuPlanReviseDetail,
  VuPlanStep,
  VuPlanStepsDetail,
} from "@velkin/ui/plan-review";

export interface Props {
  heading?: string;
  steps?: VuPlanStep[];
  status?: VuPlanReviewStatus;
  editable?: boolean;
}
defineOptions({ name: "PlanReview" });

const vueProps = withDefaults(defineProps<Props>(), { editable: undefined });

const attrs = useAttrs();
const defaults = reactive({} as Props);
const vDefaults = {
  created(el: any) {
    for (const p in vueProps) {
      defaults[p as keyof Props] = el[p];
    }
  },
};

/** Props that the app has passed at least once. */
const passed = new Set<string>();

const emit = defineEmits<{
  (e: "vu-approve", payload: CustomEvent<VuPlanStepsDetail>): void;
  (e: "vu-revise", payload: CustomEvent<VuPlanReviseDetail>): void;
  (e: "vu-change", payload: CustomEvent<VuPlanStepsDetail>): void;
}>();

const slots = useSlots() as Slots;

const render = () => {
  const eventProps = {
    onVuApprove: (event: CustomEvent<VuPlanStepsDetail>) =>
      emit("vu-approve", event as CustomEvent<VuPlanStepsDetail>),
    onVuRevise: (event: CustomEvent<VuPlanReviseDetail>) =>
      emit("vu-revise", event as CustomEvent<VuPlanReviseDetail>),
    onVuChange: (event: CustomEvent<VuPlanStepsDetail>) =>
      emit("vu-change", event as CustomEvent<VuPlanStepsDetail>),
  };
  const props = eventProps as typeof eventProps & Props;

  for (const p in vueProps) {
    const v = vueProps[p as keyof Props];
    if (v !== undefined) passed.add(p);
    if (passed.has(p)) {
      (props[p as keyof Props] as unknown) = v ?? defaults[p as keyof Props];
    }
  }

  return h("vu-plan-review", { ...attrs, ...props }, assignSlotNodes(slots));
};
</script>
<template><render v-defaults /></template>
