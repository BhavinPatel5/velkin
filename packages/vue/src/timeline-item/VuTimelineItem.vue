<script lang="ts">
export type {
  VuTimelineItemStatus,
  VuTimelineLayout,
  VuTimelineSize,
} from "@velkin/ui/timeline-item";
</script>
<script setup lang="ts">
import { h, useSlots, reactive, useAttrs } from "vue";
import { assignSlotNodes, Slots } from "@lit-labs/vue-utils/wrapper-utils.js";
import "@velkin/ui/timeline-item";
import { VuTimelineItemStatus, VuTimelineLayout, VuTimelineSize } from "@velkin/ui/timeline-item";

export interface Props {
  status?: VuTimelineItemStatus;
  heading?: string;
  description?: string;
  time?: string;
  icon?: string;
  layout?: VuTimelineLayout;
  size?: VuTimelineSize;
}
defineOptions({ name: "TimelineItem" });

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

  return h("vu-timeline-item", { ...attrs, ...props }, assignSlotNodes(slots));
};
</script>
<template><render v-defaults /></template>
