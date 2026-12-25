<script lang="ts">
export type {
  VuStepsLabelPlacement,
  VuStepsOrientation,
  VuStepsPanelDirection,
  VuStepsSize,
  VuStepStatus,
  VuStepsVariant,
} from "@velkin/ui/step-item";
</script>
<script setup lang="ts">
import { h, useSlots, reactive, useAttrs } from "vue";
import { assignSlotNodes, Slots } from "@lit-labs/vue-utils/wrapper-utils.js";
import "@velkin/ui/step-item";
import {
  VuStepsLabelPlacement,
  VuStepsOrientation,
  VuStepsPanelDirection,
  VuStepsSize,
  VuStepStatus,
  VuStepsVariant,
} from "@velkin/ui/step-item";

export interface Props {
  label?: string;
  hint?: string;
  disabled?: boolean;
  optional?: boolean;
  status?: "" | VuStepStatus;
  icon?: string;
  checkedIcon?: string;
  index?: number;
  current?: boolean;
  expandAll?: boolean;
  completed?: boolean;
  last?: boolean;
  showConnector?: boolean;
  connectorActive?: boolean;
  resolvedStatus?: VuStepStatus;
  orientation?: VuStepsOrientation;
  showNumbers?: boolean;
  showLabels?: boolean;
  labelPlacement?: VuStepsLabelPlacement;
  readonly?: boolean;
  size?: VuStepsSize;
  variant?: VuStepsVariant;
  stepIconDefault?: string;
  checkedIconDefault?: string;
  errorIconDefault?: string;
  leaving?: boolean;
  panelDirection?: VuStepsPanelDirection;
}
defineOptions({ name: "StepItem" });

const vueProps = withDefaults(defineProps<Props>(), {
  disabled: undefined,
  optional: undefined,
  current: undefined,
  expandAll: undefined,
  completed: undefined,
  last: undefined,
  showConnector: undefined,
  connectorActive: undefined,
  showNumbers: undefined,
  showLabels: undefined,
  readonly: undefined,
  leaving: undefined,
});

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

const slots = useSlots() as Slots;

const render = () => {
  const eventProps = {};
  const props = eventProps as typeof eventProps & Props;

  for (const p in vueProps) {
    const v = vueProps[p as keyof Props];
    if (v !== undefined) passed.add(p);
    if (passed.has(p)) {
      (props[p as keyof Props] as unknown) = v ?? defaults[p as keyof Props];
    }
  }

  return h("vu-step-item", { ...attrs, ...props }, assignSlotNodes(slots));
};
</script>
<template><render v-defaults /></template>
