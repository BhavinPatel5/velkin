<script lang="ts">
export type { VuActivityChangeDetail, VuActivityItem } from "@velkin/ui/activity-bar";
</script>
<script setup lang="ts">
import { h, useSlots, reactive, useAttrs } from "vue";
import { assignSlotNodes, Slots } from "@lit-labs/vue-utils/wrapper-utils.js";
import "@velkin/ui/activity-bar";
import { VuActivityChangeDetail, VuActivityItem } from "@velkin/ui/activity-bar";

export interface Props {
  items?: VuActivityItem[];
  endItems?: VuActivityItem[];
  value?: string;
  collapsible?: boolean;
  label?: string;
}
defineOptions({ name: "ActivityBar" });

const vueProps = withDefaults(defineProps<Props>(), { collapsible: undefined });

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
  (e: "vu-change", payload: CustomEvent<VuActivityChangeDetail>): void;
}>();

const slots = useSlots() as Slots;

const render = () => {
  const eventProps = {
    onVuChange: (event: CustomEvent<VuActivityChangeDetail>) =>
      emit("vu-change", event as CustomEvent<VuActivityChangeDetail>),
  };
  const props = eventProps as typeof eventProps & Props;

  for (const p in vueProps) {
    const v = vueProps[p as keyof Props];
    if (v !== undefined) passed.add(p);
    if (passed.has(p)) {
      (props[p as keyof Props] as unknown) = v ?? defaults[p as keyof Props];
    }
  }

  return h("vu-activity-bar", { ...attrs, ...props }, assignSlotNodes(slots));
};
</script>
<template><render v-defaults /></template>
