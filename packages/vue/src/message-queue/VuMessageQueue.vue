<script lang="ts">
export type {
  VuQueuedMessage,
  VuQueueEditDetail,
  VuQueueItemDetail,
} from "@velkin/ui/message-queue";
</script>
<script setup lang="ts">
import { h, useSlots, reactive, useAttrs } from "vue";
import { assignSlotNodes, Slots } from "@lit-labs/vue-utils/wrapper-utils.js";
import "@velkin/ui/message-queue";
import { VuQueuedMessage, VuQueueEditDetail, VuQueueItemDetail } from "@velkin/ui/message-queue";

export interface Props {
  items?: VuQueuedMessage[];
  paused?: boolean;
}
defineOptions({ name: "MessageQueue" });

const vueProps = withDefaults(defineProps<Props>(), { paused: undefined });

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
  (e: "vu-pause-change", payload: CustomEvent<{ paused: boolean }>): void;
  (e: "vu-edit", payload: CustomEvent<VuQueueEditDetail>): void;
  (e: "vu-send-now", payload: CustomEvent<VuQueueItemDetail>): void;
  (e: "vu-remove", payload: CustomEvent<VuQueueItemDetail>): void;
}>();

const slots = useSlots() as Slots;

const render = () => {
  const eventProps = {
    onVuPauseChange: (event: CustomEvent<{ paused: boolean }>) =>
      emit("vu-pause-change", event as CustomEvent<{ paused: boolean }>),
    onVuEdit: (event: CustomEvent<VuQueueEditDetail>) =>
      emit("vu-edit", event as CustomEvent<VuQueueEditDetail>),
    onVuSendNow: (event: CustomEvent<VuQueueItemDetail>) =>
      emit("vu-send-now", event as CustomEvent<VuQueueItemDetail>),
    onVuRemove: (event: CustomEvent<VuQueueItemDetail>) =>
      emit("vu-remove", event as CustomEvent<VuQueueItemDetail>),
  };
  const props = eventProps as typeof eventProps & Props;

  for (const p in vueProps) {
    const v = vueProps[p as keyof Props];
    if (v !== undefined) passed.add(p);
    if (passed.has(p)) {
      (props[p as keyof Props] as unknown) = v ?? defaults[p as keyof Props];
    }
  }

  return h("vu-message-queue", { ...attrs, ...props }, assignSlotNodes(slots));
};
</script>
<template><render v-defaults /></template>
