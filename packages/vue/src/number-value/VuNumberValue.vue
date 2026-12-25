<script lang="ts">
export type {
  VuNumberValueFormat,
  VuNumberValueNotation,
  VuNumberValueSignDisplay,
} from "@velkin/ui/number-value";
</script>
<script setup lang="ts">
import { h, useSlots, reactive, useAttrs } from "vue";
import { assignSlotNodes, Slots } from "@lit-labs/vue-utils/wrapper-utils.js";
import "@velkin/ui/number-value";
import {
  VuNumberValueFormat,
  VuNumberValueNotation,
  VuNumberValueSignDisplay,
} from "@velkin/ui/number-value";

export interface Props {
  value?: number | undefined;
  format?: VuNumberValueFormat;
  currency?: string;
  unit?: string;
  notation?: VuNumberValueNotation;
  minFractionDigits?: number | undefined;
  maxFractionDigits?: number | undefined;
  signDisplay?: VuNumberValueSignDisplay;
  locale?: string;
  placeholder?: string;
}
defineOptions({ name: "NumberValue" });

const vueProps = defineProps<Props>();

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

  return h("vu-number-value", { ...attrs, ...props }, assignSlotNodes(slots));
};
</script>
<template><render v-defaults /></template>
