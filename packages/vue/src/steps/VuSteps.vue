<script lang="ts">
export type {
  VuStepsChangeDetail,
  VuStepsLabelPlacement,
  VuStepsOrientation,
  VuStepsSize,
  VuStepStateItem,
  VuStepsVariant,
} from "@velkin/ui/steps";
</script>
<script setup lang="ts">
import { h, useSlots, reactive, useAttrs } from "vue";
import { assignSlotNodes, Slots } from "@lit-labs/vue-utils/wrapper-utils.js";
import "@velkin/ui/steps";
import {
  VuStepsChangeDetail,
  VuStepsLabelPlacement,
  VuStepsOrientation,
  VuStepsSize,
  VuStepStateItem,
  VuStepsVariant,
} from "@velkin/ui/steps";

export interface Props {
  steps?: VuStepStateItem[];
  currentStep?: number;
  defaultCurrentStep?: number;
  lastCompletedStep?: number;
  orientation?: VuStepsOrientation;
  labelPlacement?: VuStepsLabelPlacement;
  size?: VuStepsSize;
  variant?: VuStepsVariant;
  allowStepJump?: boolean;
  showNumbers?: boolean;
  showLabels?: boolean;
  readonly?: boolean;
  expandAll?: boolean;
  label?: string;
  completedSteps?: number[] | null;
  stepIcon?: string;
  checkedIcon?: string;
  errorIcon?: string;
}
defineOptions({ name: "Steps" });

const vueProps = withDefaults(defineProps<Props>(), {
  allowStepJump: undefined,
  showNumbers: undefined,
  showLabels: undefined,
  readonly: undefined,
  expandAll: undefined,
});

const attrs = useAttrs();
const __velkinM0 = defineModel<Props["currentStep"] | undefined>("currentStep", {
  required: false,
});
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
  (e: "vu-change", payload: CustomEvent<VuStepsChangeDetail>): void;
}>();

const slots = useSlots() as Slots;

const render = () => {
  const eventProps = {
    onVuChange: (event: CustomEvent<VuStepsChangeDetail>) => {
      emit("vu-change", event as CustomEvent<VuStepsChangeDetail>);
      if (event.target === event.currentTarget && !event.defaultPrevented) {
        const __d = (event as CustomEvent<Record<string, unknown>>).detail;
        __velkinM0.value =
          __d != null &&
          typeof __d === "object" &&
          Object.prototype.hasOwnProperty.call(__d, "step")
            ? ((__d as Record<string, unknown>)["step"] as Props["currentStep"])
            : undefined;
      }
    },
  };
  const props = eventProps as typeof eventProps & Props;

  for (const p in vueProps) {
    const v = vueProps[p as keyof Props];
    if (v !== undefined) passed.add(p);
    if (passed.has(p)) {
      (props[p as keyof Props] as unknown) = v ?? defaults[p as keyof Props];
    }
  }

  if (__velkinM0.value !== undefined)
    (props as unknown as Record<string, unknown>)["currentStep"] = __velkinM0.value;

  return h("vu-steps", { ...attrs, ...props }, assignSlotNodes(slots));
};
</script>
<template><render v-defaults /></template>
