<script lang="ts">
export type {
  VuAccordionItemBeforeOpenChangeDetail,
  VuAccordionItemHeadingLevel,
  VuAccordionItemOpenChangeDetail,
} from "@velkin/ui/accordion-item";
</script>
<script setup lang="ts">
import { h, useSlots, reactive, useAttrs } from "vue";
import { assignSlotNodes, Slots } from "@lit-labs/vue-utils/wrapper-utils.js";
import "@velkin/ui/accordion-item";
import {
  VuAccordionItemBeforeOpenChangeDetail,
  VuAccordionItemHeadingLevel,
  VuAccordionItemOpenChangeDetail,
} from "@velkin/ui/accordion-item";

export interface Props {
  open?: boolean;
  disabled?: boolean;
  headingLevel?: VuAccordionItemHeadingLevel;
}
defineOptions({ name: "AccordionItem" });

const vueProps = withDefaults(defineProps<Props>(), { open: undefined, disabled: undefined });

const attrs = useAttrs();
const __velkinM0 = defineModel<Props["open"] | undefined>("open", {
  required: false,
  default: undefined,
});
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
  (e: "vu-before-open-change", payload: CustomEvent<VuAccordionItemBeforeOpenChangeDetail>): void;
  (e: "vu-open-change", payload: CustomEvent<VuAccordionItemOpenChangeDetail>): void;
}>();

const slots = useSlots() as Slots;

const render = () => {
  const eventProps = {
    onVuBeforeOpenChange: (event: CustomEvent<VuAccordionItemBeforeOpenChangeDetail>) =>
      emit("vu-before-open-change", event as CustomEvent<VuAccordionItemBeforeOpenChangeDetail>),
    onVuOpenChange: (event: CustomEvent<VuAccordionItemOpenChangeDetail>) => {
      if (event.target === event.currentTarget) {
        const __d = (event as CustomEvent<Record<string, unknown>>).detail;
        __velkinM0.value =
          __d != null &&
          typeof __d === "object" &&
          Object.prototype.hasOwnProperty.call(__d, "open")
            ? ((__d as Record<string, unknown>)["open"] as Props["open"])
            : undefined;
      }
      emit("vu-open-change", event as CustomEvent<VuAccordionItemOpenChangeDetail>);
    },
  };
  const props = eventProps as typeof eventProps & Props;

  for (const p in vueProps) {
    const v = vueProps[p as keyof Props];
    if (v !== undefined) passed.add(p);
    if (passed.has(p)) {
      (props[p as keyof Props] as unknown) = v ?? defaults[p as keyof Props];
    }
  }

  if (__velkinM0.value !== undefined)
    (props as unknown as Record<string, unknown>)["open"] = __velkinM0.value;

  return h("vu-accordion-item", { ...attrs, ...props }, assignSlotNodes(slots));
};
</script>
<template><render v-defaults /></template>
