<script lang="ts">
export type { VuActionBarClearDetail, VuActionBarPlacement } from "@velkin/ui/action-bar";
</script>
<script setup lang="ts">
import { h, useSlots, reactive, useAttrs } from "vue";
import { assignSlotNodes, Slots } from "@lit-labs/vue-utils/wrapper-utils.js";
import "@velkin/ui/action-bar";
import { VuActionBarClearDetail, VuActionBarPlacement } from "@velkin/ui/action-bar";

export interface Props {
  count?: number;
  open?: boolean;
  placement?: VuActionBarPlacement;
  label?: string;
  clearLabel?: string;
}
defineOptions({ name: "ActionBar" });

const vueProps = withDefaults(defineProps<Props>(), { open: undefined });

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
  (e: "vu-clear", payload: CustomEvent<VuActionBarClearDetail>): void;
}>();

const slots = useSlots() as Slots;

const render = () => {
  const eventProps = {
    onVuClear: (event: CustomEvent<VuActionBarClearDetail>) =>
      emit("vu-clear", event as CustomEvent<VuActionBarClearDetail>),
  };
  const props = eventProps as typeof eventProps & Props;

  for (const p in vueProps) {
    const v = vueProps[p as keyof Props];
    if (v !== undefined) passed.add(p);
    if (passed.has(p)) {
      (props[p as keyof Props] as unknown) = v ?? defaults[p as keyof Props];
    }
  }

  return h("vu-action-bar", { ...attrs, ...props }, assignSlotNodes(slots));
};
</script>
<template><render v-defaults /></template>
