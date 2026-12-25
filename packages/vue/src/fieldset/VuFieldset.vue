<script lang="ts">
export type { VuFieldsetSize, VuFieldsetVariant } from "@velkin/ui/fieldset";
</script>
<script setup lang="ts">
import { h, useSlots, reactive, useAttrs } from "vue";
import { assignSlotNodes, Slots } from "@lit-labs/vue-utils/wrapper-utils.js";
import "@velkin/ui/fieldset";
import { VuFieldsetSize, VuFieldsetVariant } from "@velkin/ui/fieldset";

export interface Props {
  legend?: string;
  description?: string;
  error?: string;
  disabled?: boolean;
  columns?: number;
  variant?: VuFieldsetVariant;
  size?: VuFieldsetSize;
}
defineOptions({ name: "Fieldset" });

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

  return h("vu-fieldset", { ...attrs, ...props }, assignSlotNodes(slots));
};
</script>
<template><render v-defaults /></template>
