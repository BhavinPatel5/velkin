<script lang="ts">
export type {
  VuModelOption,
  VuModelSelectorChangeDetail,
  VuModelSelectorSize,
} from "@velkin/ui/model-selector";
</script>
<script setup lang="ts">
import { h, useSlots, reactive, useAttrs } from "vue";
import { assignSlotNodes, Slots } from "@lit-labs/vue-utils/wrapper-utils.js";
import "@velkin/ui/model-selector";
import {
  VuModelOption,
  VuModelSelectorChangeDetail,
  VuModelSelectorSize,
} from "@velkin/ui/model-selector";

export interface Props {
  models?: VuModelOption[];
  value?: string;
  effort?: string;
  label?: string;
  effortLabel?: string;
  size?: VuModelSelectorSize;
  disabled?: boolean;
}
defineOptions({ name: "ModelSelector" });

const vueProps = withDefaults(defineProps<Props>(), { disabled: undefined });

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
  (e: "vu-change", payload: CustomEvent<VuModelSelectorChangeDetail>): void;
  (e: "vu-effort-change", payload: CustomEvent<VuModelSelectorChangeDetail>): void;
}>();

const slots = useSlots() as Slots;

const render = () => {
  const eventProps = {
    onVuChange: (event: CustomEvent<VuModelSelectorChangeDetail>) =>
      emit("vu-change", event as CustomEvent<VuModelSelectorChangeDetail>),
    onVuEffortChange: (event: CustomEvent<VuModelSelectorChangeDetail>) =>
      emit("vu-effort-change", event as CustomEvent<VuModelSelectorChangeDetail>),
  };
  const props = eventProps as typeof eventProps & Props;

  for (const p in vueProps) {
    const v = vueProps[p as keyof Props];
    if (v !== undefined) passed.add(p);
    if (passed.has(p)) {
      (props[p as keyof Props] as unknown) = v ?? defaults[p as keyof Props];
    }
  }

  return h("vu-model-selector", { ...attrs, ...props }, assignSlotNodes(slots));
};
</script>
<template><render v-defaults /></template>
