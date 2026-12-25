<script lang="ts">
export type { VuRegionAskDetail } from "@velkin/ui/region-select";
</script>
<script setup lang="ts">
import { h, useSlots, reactive, useAttrs } from "vue";
import { assignSlotNodes, Slots } from "@lit-labs/vue-utils/wrapper-utils.js";
import "@velkin/ui/region-select";
import { VuRegionAskDetail } from "@velkin/ui/region-select";

export interface Props {
  active?: boolean;
  placeholder?: string;
}
defineOptions({ name: "RegionSelect" });

const vueProps = withDefaults(defineProps<Props>(), { active: undefined });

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
  (e: "vu-region-ask", payload: CustomEvent<VuRegionAskDetail>): void;
  (e: "vu-region-cancel", payload: CustomEvent<void>): void;
}>();

const slots = useSlots() as Slots;

const render = () => {
  const eventProps = {
    onVuRegionAsk: (event: CustomEvent<VuRegionAskDetail>) =>
      emit("vu-region-ask", event as CustomEvent<VuRegionAskDetail>),
    onVuRegionCancel: (event: CustomEvent<void>) =>
      emit("vu-region-cancel", event as CustomEvent<void>),
  };
  const props = eventProps as typeof eventProps & Props;

  for (const p in vueProps) {
    const v = vueProps[p as keyof Props];
    if (v !== undefined) passed.add(p);
    if (passed.has(p)) {
      (props[p as keyof Props] as unknown) = v ?? defaults[p as keyof Props];
    }
  }

  return h("vu-region-select", { ...attrs, ...props }, assignSlotNodes(slots));
};
</script>
<template><render v-defaults /></template>
