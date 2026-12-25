<script lang="ts">
export type {
  VuCardActivateDetail,
  VuCardOrientation,
  VuCardSize,
  VuCardVariant,
} from "@velkin/ui/card";
</script>
<script setup lang="ts">
import { h, useSlots, reactive, useAttrs } from "vue";
import { assignSlotNodes, Slots } from "@lit-labs/vue-utils/wrapper-utils.js";
import "@velkin/ui/card";
import {
  VuCardActivateDetail,
  VuCardOrientation,
  VuCardSize,
  VuCardVariant,
} from "@velkin/ui/card";

export interface Props {
  variant?: VuCardVariant;
  size?: VuCardSize;
  orientation?: VuCardOrientation;
  divider?: boolean;
  flush?: boolean;
  interactive?: boolean;
  selected?: boolean;
  selectable?: boolean;
  disabled?: boolean;
  label?: string;
}
defineOptions({ name: "Card" });

const vueProps = withDefaults(defineProps<Props>(), {
  divider: undefined,
  flush: undefined,
  interactive: undefined,
  selected: undefined,
  selectable: undefined,
  disabled: undefined,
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

const emit = defineEmits<{
  (e: "vu-activate", payload: CustomEvent<VuCardActivateDetail>): void;
}>();

const slots = useSlots() as Slots;

const render = () => {
  const eventProps = {
    onVuActivate: (event: CustomEvent<VuCardActivateDetail>) =>
      emit("vu-activate", event as CustomEvent<VuCardActivateDetail>),
  };
  const props = eventProps as typeof eventProps & Props;

  for (const p in vueProps) {
    const v = vueProps[p as keyof Props];
    if (v !== undefined) passed.add(p);
    if (passed.has(p)) {
      (props[p as keyof Props] as unknown) = v ?? defaults[p as keyof Props];
    }
  }

  return h("vu-card", { ...attrs, ...props }, assignSlotNodes(slots));
};
</script>
<template><render v-defaults /></template>
