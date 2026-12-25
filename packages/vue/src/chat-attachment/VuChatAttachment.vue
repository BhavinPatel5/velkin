<script lang="ts">
export type {
  VuChatAttachmentRemoveDetail,
  VuChatAttachmentStatus,
  VuChatSize,
} from "@velkin/ui/chat-attachment";
</script>
<script setup lang="ts">
import { h, useSlots, reactive, useAttrs } from "vue";
import { assignSlotNodes, Slots } from "@lit-labs/vue-utils/wrapper-utils.js";
import "@velkin/ui/chat-attachment";
import {
  VuChatAttachmentRemoveDetail,
  VuChatAttachmentStatus,
  VuChatSize,
} from "@velkin/ui/chat-attachment";

export interface Props {
  name?: string;
  href?: string;
  mime?: string;
  sizeLabel?: string;
  status?: VuChatAttachmentStatus;
  progress?: number;
  closable?: boolean;
  size?: VuChatSize;
  removeLabel?: string;
  retryLabel?: string;
}
defineOptions({ name: "ChatAttachment" });

const vueProps = withDefaults(defineProps<Props>(), { closable: undefined });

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
  (e: "vu-close", payload: CustomEvent<VuChatAttachmentRemoveDetail>): void;
  (e: "vu-retry", payload: CustomEvent<VuChatAttachmentRemoveDetail>): void;
}>();

const slots = useSlots() as Slots;

const render = () => {
  const eventProps = {
    onVuClose: (event: CustomEvent<VuChatAttachmentRemoveDetail>) =>
      emit("vu-close", event as CustomEvent<VuChatAttachmentRemoveDetail>),
    onVuRetry: (event: CustomEvent<VuChatAttachmentRemoveDetail>) =>
      emit("vu-retry", event as CustomEvent<VuChatAttachmentRemoveDetail>),
  };
  const props = eventProps as typeof eventProps & Props;

  for (const p in vueProps) {
    const v = vueProps[p as keyof Props];
    if (v !== undefined) passed.add(p);
    if (passed.has(p)) {
      (props[p as keyof Props] as unknown) = v ?? defaults[p as keyof Props];
    }
  }

  return h("vu-chat-attachment", { ...attrs, ...props }, assignSlotNodes(slots));
};
</script>
<template><render v-defaults /></template>
