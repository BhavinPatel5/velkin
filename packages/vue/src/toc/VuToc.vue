<script lang="ts">
export type {
  VuTocActivateDetail,
  VuTocChangeDetail,
  VuTocItem,
  VuTocTarget,
  VuTocVariant,
} from "@velkin/ui/toc";
</script>
<script setup lang="ts">
import { h, useSlots, reactive, useAttrs } from "vue";
import { assignSlotNodes, Slots } from "@lit-labs/vue-utils/wrapper-utils.js";
import "@velkin/ui/toc";
import {
  VuTocActivateDetail,
  VuTocChangeDetail,
  VuTocItem,
  VuTocTarget,
  VuTocVariant,
} from "@velkin/ui/toc";

export interface Props {
  items?: VuTocItem[];
  target?: VuTocTarget;
  selector?: string;
  variant?: VuTocVariant;
  label?: string;
  value?: string;
}
defineOptions({ name: "Toc" });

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

const emit = defineEmits<{
  (e: "vu-change", payload: CustomEvent<VuTocChangeDetail>): void;
  (e: "vu-activate", payload: CustomEvent<VuTocActivateDetail>): void;
}>();

const slots = useSlots() as Slots;

const render = () => {
  const eventProps = {
    onVuChange: (event: CustomEvent<VuTocChangeDetail>) =>
      emit("vu-change", event as CustomEvent<VuTocChangeDetail>),
    onVuActivate: (event: CustomEvent<VuTocActivateDetail>) =>
      emit("vu-activate", event as CustomEvent<VuTocActivateDetail>),
  };
  const props = eventProps as typeof eventProps & Props;

  for (const p in vueProps) {
    const v = vueProps[p as keyof Props];
    if (v !== undefined) passed.add(p);
    if (passed.has(p)) {
      (props[p as keyof Props] as unknown) = v ?? defaults[p as keyof Props];
    }
  }

  return h("vu-toc", { ...attrs, ...props }, assignSlotNodes(slots));
};
</script>
<template><render v-defaults /></template>
