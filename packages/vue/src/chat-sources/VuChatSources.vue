<script lang="ts">
export type { VuChatOpenChangeDetail, VuChatSize, VuChatSource } from "@velkin/ui/chat-sources";
</script>
<script setup lang="ts">
import { h, useSlots, reactive, useAttrs } from "vue";
import { assignSlotNodes, Slots } from "@lit-labs/vue-utils/wrapper-utils.js";
import "@velkin/ui/chat-sources";
import { VuChatOpenChangeDetail, VuChatSize, VuChatSource } from "@velkin/ui/chat-sources";

export interface Props {
  sources?: VuChatSource[];
  open?: boolean;
  heading?: string;
  size?: VuChatSize;
}
defineOptions({ name: "ChatSources" });

const vueProps = withDefaults(defineProps<Props>(), { open: undefined });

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
  (e: "vu-open-change", payload: CustomEvent<VuChatOpenChangeDetail>): void;
}>();

const slots = useSlots() as Slots;

const render = () => {
  const eventProps = {
    onVuOpenChange: (event: CustomEvent<VuChatOpenChangeDetail>) =>
      emit("vu-open-change", event as CustomEvent<VuChatOpenChangeDetail>),
  };
  const props = eventProps as typeof eventProps & Props;

  for (const p in vueProps) {
    const v = vueProps[p as keyof Props];
    if (v !== undefined) passed.add(p);
    if (passed.has(p)) {
      (props[p as keyof Props] as unknown) = v ?? defaults[p as keyof Props];
    }
  }

  return h("vu-chat-sources", { ...attrs, ...props }, assignSlotNodes(slots));
};
</script>
<template><render v-defaults /></template>
