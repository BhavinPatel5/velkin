<script lang="ts">
export type { VuChatBranchChangeDetail, VuChatSize } from "@velkin/ui/chat-branch";
</script>
<script setup lang="ts">
import { h, useSlots, reactive, useAttrs } from "vue";
import { assignSlotNodes, Slots } from "@lit-labs/vue-utils/wrapper-utils.js";
import "@velkin/ui/chat-branch";
import { VuChatBranchChangeDetail, VuChatSize } from "@velkin/ui/chat-branch";

export interface Props {
  index?: number;
  total?: number;
  size?: VuChatSize;
  prevLabel?: string;
  nextLabel?: string;
}
defineOptions({ name: "ChatBranch" });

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
  (e: "vu-branch-change", payload: CustomEvent<VuChatBranchChangeDetail>): void;
}>();

const slots = useSlots() as Slots;

const render = () => {
  const eventProps = {
    onVuBranchChange: (event: CustomEvent<VuChatBranchChangeDetail>) =>
      emit("vu-branch-change", event as CustomEvent<VuChatBranchChangeDetail>),
  };
  const props = eventProps as typeof eventProps & Props;

  for (const p in vueProps) {
    const v = vueProps[p as keyof Props];
    if (v !== undefined) passed.add(p);
    if (passed.has(p)) {
      (props[p as keyof Props] as unknown) = v ?? defaults[p as keyof Props];
    }
  }

  return h("vu-chat-branch", { ...attrs, ...props }, assignSlotNodes(slots));
};
</script>
<template><render v-defaults /></template>
