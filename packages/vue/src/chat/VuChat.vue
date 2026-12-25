<script lang="ts">
export type { VuChatLoadOlderDetail, VuChatSize } from "@velkin/ui/chat";
</script>
<script setup lang="ts">
import { h, useSlots, reactive, useAttrs } from "vue";
import { assignSlotNodes, Slots } from "@lit-labs/vue-utils/wrapper-utils.js";
import "@velkin/ui/chat";
import { VuChatLoadOlderDetail, VuChatSize } from "@velkin/ui/chat";

export interface Props {
  size?: VuChatSize;
  autoscroll?: boolean;
  loadingOlder?: boolean;
  hideLoadOlder?: boolean;
  busy?: boolean;
  virtualize?: boolean;
  ariaLabel?: string;
  jumpLabel?: string;
  loadOlderLabel?: string;
}
defineOptions({ name: "Chat" });

const vueProps = withDefaults(defineProps<Props>(), {
  autoscroll: undefined,
  loadingOlder: undefined,
  hideLoadOlder: undefined,
  busy: undefined,
  virtualize: undefined,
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
  (e: "vu-load-older", payload: CustomEvent<VuChatLoadOlderDetail>): void;
}>();

const slots = useSlots() as Slots;

const render = () => {
  const eventProps = {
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

  return h("vu-chat", { ...attrs, ...props }, assignSlotNodes(slots));
};
</script>
<template><render v-defaults /></template>
