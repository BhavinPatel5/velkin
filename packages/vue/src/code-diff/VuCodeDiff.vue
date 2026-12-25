<script lang="ts">
export type { VuChatSize, VuCodeDiffChangeDetail, VuCodeDiffView } from "@velkin/ui/code-diff";
</script>
<script setup lang="ts">
import { h, useSlots, reactive, useAttrs } from "vue";
import { assignSlotNodes, Slots } from "@lit-labs/vue-utils/wrapper-utils.js";
import "@velkin/ui/code-diff";
import { VuChatSize, VuCodeDiffChangeDetail, VuCodeDiffView } from "@velkin/ui/code-diff";

export interface Props {
  original?: string;
  modified?: string;
  language?: string;
  filename?: string;
  view?: VuCodeDiffView;
  reviewable?: boolean;
  context?: number;
  size?: VuChatSize;
}
defineOptions({ name: "CodeDiff" });

const vueProps = withDefaults(defineProps<Props>(), { reviewable: undefined });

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
  (e: "vu-change", payload: CustomEvent<VuCodeDiffChangeDetail>): void;
}>();

const slots = useSlots() as Slots;

const render = () => {
  const eventProps = {
    onVuChange: (event: CustomEvent<VuCodeDiffChangeDetail>) =>
      emit("vu-change", event as CustomEvent<VuCodeDiffChangeDetail>),
  };
  const props = eventProps as typeof eventProps & Props;

  for (const p in vueProps) {
    const v = vueProps[p as keyof Props];
    if (v !== undefined) passed.add(p);
    if (passed.has(p)) {
      (props[p as keyof Props] as unknown) = v ?? defaults[p as keyof Props];
    }
  }

  return h("vu-code-diff", { ...attrs, ...props }, assignSlotNodes(slots));
};
</script>
<template><render v-defaults /></template>
