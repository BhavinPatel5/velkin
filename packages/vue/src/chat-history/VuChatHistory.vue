<script lang="ts">
export type {
  VuChatHistoryGroupBy,
  VuChatHistoryItem,
  VuChatHistoryItemDetail,
  VuChatHistorySort,
  VuChatHistoryViewDetail,
} from "@velkin/ui/chat-history";
</script>
<script setup lang="ts">
import { h, useSlots, reactive, useAttrs } from "vue";
import { assignSlotNodes, Slots } from "@lit-labs/vue-utils/wrapper-utils.js";
import "@velkin/ui/chat-history";
import {
  VuChatHistoryGroupBy,
  VuChatHistoryItem,
  VuChatHistoryItemDetail,
  VuChatHistorySort,
  VuChatHistoryViewDetail,
} from "@velkin/ui/chat-history";

export interface Props {
  items?: VuChatHistoryItem[];
  value?: string;
  groupBy?: VuChatHistoryGroupBy;
  sort?: VuChatHistorySort;
  query?: string;
  now?: number;
}
defineOptions({ name: "ChatHistory" });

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
  (e: "vu-select", payload: CustomEvent<VuChatHistoryItemDetail>): void;
  (e: "vu-delete", payload: CustomEvent<VuChatHistoryItemDetail>): void;
  (e: "vu-view-change", payload: CustomEvent<VuChatHistoryViewDetail>): void;
}>();

const slots = useSlots() as Slots;

const render = () => {
  const eventProps = {
    onVuSelect: (event: CustomEvent<VuChatHistoryItemDetail>) =>
      emit("vu-select", event as CustomEvent<VuChatHistoryItemDetail>),
    onVuDelete: (event: CustomEvent<VuChatHistoryItemDetail>) =>
      emit("vu-delete", event as CustomEvent<VuChatHistoryItemDetail>),
    onVuViewChange: (event: CustomEvent<VuChatHistoryViewDetail>) =>
      emit("vu-view-change", event as CustomEvent<VuChatHistoryViewDetail>),
  };
  const props = eventProps as typeof eventProps & Props;

  for (const p in vueProps) {
    const v = vueProps[p as keyof Props];
    if (v !== undefined) passed.add(p);
    if (passed.has(p)) {
      (props[p as keyof Props] as unknown) = v ?? defaults[p as keyof Props];
    }
  }

  return h("vu-chat-history", { ...attrs, ...props }, assignSlotNodes(slots));
};
</script>
<template><render v-defaults /></template>
