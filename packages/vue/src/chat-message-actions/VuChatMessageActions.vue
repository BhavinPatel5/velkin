<script lang="ts">
export type {
  VuChatFeedbackDetail,
  VuChatFeedbackKind,
  VuChatSize,
} from "@velkin/ui/chat-message-actions";
</script>
<script setup lang="ts">
import { h, useSlots, reactive, useAttrs } from "vue";
import { assignSlotNodes, Slots } from "@lit-labs/vue-utils/wrapper-utils.js";
import "@velkin/ui/chat-message-actions";
import {
  VuChatFeedbackDetail,
  VuChatFeedbackKind,
  VuChatSize,
} from "@velkin/ui/chat-message-actions";

export interface Props {
  size?: VuChatSize;
  actions?: VuChatFeedbackKind[];
  editDisabledReason?: string;
  copyValue?: string;
  copyLabel?: string;
  likeLabel?: string;
  dislikeLabel?: string;
  retryLabel?: string;
}
defineOptions({ name: "ChatMessageActions" });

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
  (e: "vu-feedback", payload: CustomEvent<VuChatFeedbackDetail>): void;
}>();

const slots = useSlots() as Slots;

const render = () => {
  const eventProps = {
    onVuFeedback: (event: CustomEvent<VuChatFeedbackDetail>) =>
      emit("vu-feedback", event as CustomEvent<VuChatFeedbackDetail>),
  };
  const props = eventProps as typeof eventProps & Props;

  for (const p in vueProps) {
    const v = vueProps[p as keyof Props];
    if (v !== undefined) passed.add(p);
    if (passed.has(p)) {
      (props[p as keyof Props] as unknown) = v ?? defaults[p as keyof Props];
    }
  }

  return h("vu-chat-message-actions", { ...attrs, ...props }, assignSlotNodes(slots));
};
</script>
<template><render v-defaults /></template>
