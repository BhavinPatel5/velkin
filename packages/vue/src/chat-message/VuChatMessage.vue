<script lang="ts">
export type { VuChatMessageFrom, VuChatMessageStatus, VuChatSize } from "@velkin/ui/chat-message";
</script>
<script setup lang="ts">
import { h, useSlots, reactive, useAttrs } from "vue";
import { assignSlotNodes, Slots } from "@lit-labs/vue-utils/wrapper-utils.js";
import "@velkin/ui/chat-message";
import { VuChatMessageFrom, VuChatMessageStatus, VuChatSize } from "@velkin/ui/chat-message";

export interface Props {
  from?: VuChatMessageFrom;
  name?: string;
  timestamp?: string;
  status?: VuChatMessageStatus;
  loading?: boolean;
  streaming?: boolean;
  editing?: boolean;
  duration?: string;
  size?: VuChatSize;
  content?: string;
}
defineOptions({ name: "ChatMessage" });

const vueProps = withDefaults(defineProps<Props>(), {
  loading: undefined,
  streaming: undefined,
  editing: undefined,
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
  (e: "vu-edit-submit", payload: CustomEvent<{ value: string }>): void;
  (e: "vu-edit-cancel", payload: CustomEvent<void>): void;
}>();

const slots = useSlots() as Slots;

const render = () => {
  const eventProps = {
    onVuEditSubmit: (event: CustomEvent<{ value: string }>) =>
      emit("vu-edit-submit", event as CustomEvent<{ value: string }>),
    onVuEditCancel: (event: CustomEvent<void>) =>
      emit("vu-edit-cancel", event as CustomEvent<void>),
  };
  const props = eventProps as typeof eventProps & Props;

  for (const p in vueProps) {
    const v = vueProps[p as keyof Props];
    if (v !== undefined) passed.add(p);
    if (passed.has(p)) {
      (props[p as keyof Props] as unknown) = v ?? defaults[p as keyof Props];
    }
  }

  return h("vu-chat-message", { ...attrs, ...props }, assignSlotNodes(slots));
};
</script>
<template><render v-defaults /></template>
