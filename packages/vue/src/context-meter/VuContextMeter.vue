<script lang="ts">
export type { VuContextMeterPart, VuContextMeterSize } from "@velkin/ui/context-meter";
</script>
<script setup lang="ts">
import { h, useSlots, reactive, useAttrs } from "vue";
import { assignSlotNodes, Slots } from "@lit-labs/vue-utils/wrapper-utils.js";
import "@velkin/ui/context-meter";
import { VuContextMeterPart, VuContextMeterSize } from "@velkin/ui/context-meter";

export interface Props {
  used?: number;
  limit?: number;
  parts?: VuContextMeterPart[];
  compactAt?: number;
  label?: string;
  showValue?: boolean;
  size?: VuContextMeterSize;
}
defineOptions({ name: "ContextMeter" });

const vueProps = withDefaults(defineProps<Props>(), { showValue: undefined });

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

  return h("vu-context-meter", { ...attrs, ...props }, assignSlotNodes(slots));
};
</script>
<template><render v-defaults /></template>
