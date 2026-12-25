<script lang="ts">
export type { VuTabOrientation } from "@velkin/ui/tab-item";
</script>
<script setup lang="ts">
import { h, useSlots, reactive, useAttrs } from "vue";
import { assignSlotNodes, Slots } from "@lit-labs/vue-utils/wrapper-utils.js";
import "@velkin/ui/tab-item";
import { VuTabOrientation } from "@velkin/ui/tab-item";

export interface Props {
  value?: string;
  label?: string;
  icon?: string;
  disabled?: boolean;
  selected?: boolean;
  tabStop?: boolean;
  segmentDisabled?: boolean;
  labelCollapsed?: boolean;
  iconOnly?: boolean;
  orientation?: VuTabOrientation;
  block?: boolean;
}
defineOptions({ name: "TabItem" });

const vueProps = withDefaults(defineProps<Props>(), {
  disabled: undefined,
  selected: undefined,
  tabStop: undefined,
  segmentDisabled: undefined,
  labelCollapsed: undefined,
  iconOnly: undefined,
  block: undefined,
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

  return h("vu-tab-item", { ...attrs, ...props }, assignSlotNodes(slots));
};
</script>
<template><render v-defaults /></template>
