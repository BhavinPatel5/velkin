<script lang="ts">
export type { VuChatSize, VuChatSuggestionSelectDetail } from "@velkin/ui/chat-suggestions";
</script>
<script setup lang="ts">
import { h, useSlots, reactive, useAttrs } from "vue";
import { assignSlotNodes, Slots } from "@lit-labs/vue-utils/wrapper-utils.js";
import "@velkin/ui/chat-suggestions";
import { VuChatSize, VuChatSuggestionSelectDetail } from "@velkin/ui/chat-suggestions";

export interface Props {
  size?: VuChatSize;
}
defineOptions({ name: "ChatSuggestions" });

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
  (e: "vu-suggestion-select", payload: CustomEvent<VuChatSuggestionSelectDetail>): void;
}>();

const slots = useSlots() as Slots;

const render = () => {
  const eventProps = {
    onVuSuggestionSelect: (event: CustomEvent<VuChatSuggestionSelectDetail>) =>
      emit("vu-suggestion-select", event as CustomEvent<VuChatSuggestionSelectDetail>),
  };
  const props = eventProps as typeof eventProps & Props;

  for (const p in vueProps) {
    const v = vueProps[p as keyof Props];
    if (v !== undefined) passed.add(p);
    if (passed.has(p)) {
      (props[p as keyof Props] as unknown) = v ?? defaults[p as keyof Props];
    }
  }

  return h("vu-chat-suggestions", { ...attrs, ...props }, assignSlotNodes(slots));
};
</script>
<template><render v-defaults /></template>
