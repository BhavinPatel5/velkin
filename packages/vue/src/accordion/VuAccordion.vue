<script lang="ts">
export type {
  VuAccordionItemBeforeOpenChangeDetail,
  VuAccordionItemOpenChangeDetail,
  VuAccordionSize,
  VuAccordionVariant,
} from "@velkin/ui/accordion";
</script>
<script setup lang="ts">
import { h, useSlots, reactive, useAttrs } from "vue";
import { assignSlotNodes, Slots } from "@lit-labs/vue-utils/wrapper-utils.js";
import "@velkin/ui/accordion";
import {
  VuAccordionItemBeforeOpenChangeDetail,
  VuAccordionItemOpenChangeDetail,
  VuAccordionSize,
  VuAccordionVariant,
} from "@velkin/ui/accordion";

export interface Props {
  multiple?: boolean;
  collapsible?: boolean;
  variant?: VuAccordionVariant;
  size?: VuAccordionSize;
  disabled?: boolean;
  flush?: boolean;
}
defineOptions({ name: "Accordion" });

const vueProps = withDefaults(defineProps<Props>(), {
  multiple: undefined,
  collapsible: undefined,
  disabled: undefined,
  flush: undefined,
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
  (e: "vu-open-change", payload: CustomEvent<VuAccordionItemOpenChangeDetail>): void;
  (e: "vu-before-open-change", payload: CustomEvent<VuAccordionItemBeforeOpenChangeDetail>): void;
}>();

const slots = useSlots() as Slots;

const render = () => {
  const eventProps = {
    onVuOpenChange: (event: CustomEvent<VuAccordionItemOpenChangeDetail>) =>
      emit("vu-open-change", event as CustomEvent<VuAccordionItemOpenChangeDetail>),
    onVuBeforeOpenChange: (event: CustomEvent<VuAccordionItemBeforeOpenChangeDetail>) =>
      emit("vu-before-open-change", event as CustomEvent<VuAccordionItemBeforeOpenChangeDetail>),
  };
  const props = eventProps as typeof eventProps & Props;

  for (const p in vueProps) {
    const v = vueProps[p as keyof Props];
    if (v !== undefined) passed.add(p);
    if (passed.has(p)) {
      (props[p as keyof Props] as unknown) = v ?? defaults[p as keyof Props];
    }
  }

  return h("vu-accordion", { ...attrs, ...props }, assignSlotNodes(slots));
};
</script>
<template><render v-defaults /></template>
