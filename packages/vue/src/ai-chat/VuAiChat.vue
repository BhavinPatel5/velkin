<script lang="ts">
export type { VuChatSize } from "@velkin/ui/ai-chat";
</script>
<script setup lang="ts">
import { h, useSlots, reactive, useAttrs } from "vue";
import { assignSlotNodes, Slots } from "@lit-labs/vue-utils/wrapper-utils.js";
import "@velkin/ui/ai-chat";
import { VuChatSize } from "@velkin/ui/ai-chat";

export interface Props {
  size?: VuChatSize;
  streaming?: boolean;
  autoscroll?: boolean;
  virtualize?: boolean;
  hideLoadOlder?: boolean;
  ariaLabel?: string;
  stopLabel?: string;
  regenerateLabel?: string;
}
defineOptions({ name: "AiChat" });

const vueProps = withDefaults(defineProps<Props>(), {
  streaming: undefined,
  autoscroll: undefined,
  virtualize: undefined,
  hideLoadOlder: undefined,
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
  (e: "vu-stop", payload: CustomEvent<Record<string, never>>): void;
  (e: "vu-regenerate", payload: CustomEvent<Record<string, never>>): void;
  (e: "vu-load-older", payload: CustomEvent<VuChatLoadOlderDetail>): void;
}>();

const slots = useSlots() as Slots;

const render = () => {
  const eventProps = {
    onVuStop: (event: CustomEvent<Record<string, never>>) =>
      emit("vu-stop", event as CustomEvent<Record<string, never>>),
    onVuRegenerate: (event: CustomEvent<Record<string, never>>) =>
      emit("vu-regenerate", event as CustomEvent<Record<string, never>>),
    onVuLoadOlder: (event: CustomEvent<VuChatLoadOlderDetail>) =>
      emit("vu-load-older", event as CustomEvent<VuChatLoadOlderDetail>),
  };
  const props = eventProps as typeof eventProps & Props;

  for (const p in vueProps) {
    const v = vueProps[p as keyof Props];
    if (v !== undefined) passed.add(p);
    if (passed.has(p)) {
      (props[p as keyof Props] as unknown) = v ?? defaults[p as keyof Props];
    }
  }

  return h("vu-ai-chat", { ...attrs, ...props }, assignSlotNodes(slots));
};
</script>
<template><render v-defaults /></template>
