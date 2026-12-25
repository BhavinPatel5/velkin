<script lang="ts">
export type { VuMarkupDoneDetail, VuMarkupTool } from "@velkin/ui/image-markup";
</script>
<script setup lang="ts">
import { h, useSlots, reactive, useAttrs } from "vue";
import { assignSlotNodes, Slots } from "@lit-labs/vue-utils/wrapper-utils.js";
import "@velkin/ui/image-markup";
import { VuMarkupDoneDetail, VuMarkupTool } from "@velkin/ui/image-markup";

export interface Props {
  src?: string;
  alt?: string;
  tool?: VuMarkupTool;
  color?: string;
}
defineOptions({ name: "ImageMarkup" });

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
  (e: "vu-done", payload: CustomEvent<VuMarkupDoneDetail>): void;
  (e: "vu-cancel", payload: CustomEvent<void>): void;
}>();

const slots = useSlots() as Slots;

const render = () => {
  const eventProps = {
    onVuDone: (event: CustomEvent<VuMarkupDoneDetail>) =>
      emit("vu-done", event as CustomEvent<VuMarkupDoneDetail>),
    onVuCancel: (event: CustomEvent<void>) => emit("vu-cancel", event as CustomEvent<void>),
  };
  const props = eventProps as typeof eventProps & Props;

  for (const p in vueProps) {
    const v = vueProps[p as keyof Props];
    if (v !== undefined) passed.add(p);
    if (passed.has(p)) {
      (props[p as keyof Props] as unknown) = v ?? defaults[p as keyof Props];
    }
  }

  return h("vu-image-markup", { ...attrs, ...props }, assignSlotNodes(slots));
};
</script>
<template><render v-defaults /></template>
