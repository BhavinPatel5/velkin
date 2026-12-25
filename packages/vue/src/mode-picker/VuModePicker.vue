<script lang="ts">
export type { VuModeChangeDetail, VuModeOption } from "@velkin/ui/mode-picker";
</script>
<script setup lang="ts">
import { h, useSlots, reactive, useAttrs } from "vue";
import { assignSlotNodes, Slots } from "@lit-labs/vue-utils/wrapper-utils.js";
import "@velkin/ui/mode-picker";
import { VuModeChangeDetail, VuModeOption } from "@velkin/ui/mode-picker";

export interface Props {
  modes?: VuModeOption[];
  value?: string;
  hotkey?: string;
  hotkeyScope?: string;
  label?: string;
  disabled?: boolean;
}
defineOptions({ name: "ModePicker" });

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
  (e: "vu-change", payload: CustomEvent<VuModeChangeDetail>): void;
}>();

const slots = useSlots() as Slots;

const render = () => {
  const eventProps = {
    onVuChange: (event: CustomEvent<VuModeChangeDetail>) =>
      emit("vu-change", event as CustomEvent<VuModeChangeDetail>),
  };
  const props = eventProps as typeof eventProps & Props;

  for (const p in vueProps) {
    const v = vueProps[p as keyof Props];
    if (v !== undefined) passed.add(p);
    if (passed.has(p)) {
      (props[p as keyof Props] as unknown) = v ?? defaults[p as keyof Props];
    }
  }

  return h("vu-mode-picker", { ...attrs, ...props }, assignSlotNodes(slots));
};
</script>
<template><render v-defaults /></template>
