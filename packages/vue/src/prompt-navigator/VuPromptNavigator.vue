<script lang="ts">
export type { VuNavigatorPrompt, VuPromptNavigateDetail } from "@velkin/ui/prompt-navigator";
</script>
<script setup lang="ts">
import { h, useSlots, reactive, useAttrs } from "vue";
import { assignSlotNodes, Slots } from "@lit-labs/vue-utils/wrapper-utils.js";
import "@velkin/ui/prompt-navigator";
import { VuNavigatorPrompt, VuPromptNavigateDetail } from "@velkin/ui/prompt-navigator";

export interface Props {
  prompts?: VuNavigatorPrompt[];
  value?: string;
}
defineOptions({ name: "PromptNavigator" });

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
  (e: "vu-navigate", payload: CustomEvent<VuPromptNavigateDetail>): void;
}>();

const slots = useSlots() as Slots;

const render = () => {
  const eventProps = {
    onVuNavigate: (event: CustomEvent<VuPromptNavigateDetail>) =>
      emit("vu-navigate", event as CustomEvent<VuPromptNavigateDetail>),
  };
  const props = eventProps as typeof eventProps & Props;

  for (const p in vueProps) {
    const v = vueProps[p as keyof Props];
    if (v !== undefined) passed.add(p);
    if (passed.has(p)) {
      (props[p as keyof Props] as unknown) = v ?? defaults[p as keyof Props];
    }
  }

  return h("vu-prompt-navigator", { ...attrs, ...props }, assignSlotNodes(slots));
};
</script>
<template><render v-defaults /></template>
