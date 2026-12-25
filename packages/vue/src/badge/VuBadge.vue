<script lang="ts">
export type { VuBadgeColor, VuBadgeOverlap, VuBadgePosition, VuBadgeSize } from "@velkin/ui/badge";
</script>
<script setup lang="ts">
import { h, useSlots, reactive, useAttrs } from "vue";
import { assignSlotNodes, Slots } from "@lit-labs/vue-utils/wrapper-utils.js";
import "@velkin/ui/badge";
import { VuBadgeColor, VuBadgeOverlap, VuBadgePosition, VuBadgeSize } from "@velkin/ui/badge";

export interface Props {
  value?: string;
  max?: number;
  dot?: boolean;
  size?: VuBadgeSize;
  color?: VuBadgeColor;
  position?: VuBadgePosition;
  overlap?: VuBadgeOverlap;
  show?: boolean;
  hideOnZero?: boolean;
  processing?: boolean;
  disabled?: boolean;
  label?: string;
  live?: boolean;
}
defineOptions({ name: "Badge" });

const vueProps = withDefaults(defineProps<Props>(), {
  dot: undefined,
  show: undefined,
  hideOnZero: undefined,
  processing: undefined,
  disabled: undefined,
  live: undefined,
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

  return h("vu-badge", { ...attrs, ...props }, assignSlotNodes(slots));
};
</script>
<template><render v-defaults /></template>
