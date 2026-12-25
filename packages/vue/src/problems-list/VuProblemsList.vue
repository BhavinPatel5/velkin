<script lang="ts">
export type { VuProblem, VuProblemDetail } from "@velkin/ui/problems-list";
</script>
<script setup lang="ts">
import { h, useSlots, reactive, useAttrs } from "vue";
import { assignSlotNodes, Slots } from "@lit-labs/vue-utils/wrapper-utils.js";
import "@velkin/ui/problems-list";
import { VuProblem, VuProblemDetail } from "@velkin/ui/problems-list";

export interface Props {
  problems?: VuProblem[];
  fixable?: boolean;
}
defineOptions({ name: "ProblemsList" });

const vueProps = withDefaults(defineProps<Props>(), { fixable: undefined });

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
  (e: "vu-open", payload: CustomEvent<VuProblemDetail>): void;
  (e: "vu-fix", payload: CustomEvent<VuProblemDetail>): void;
}>();

const slots = useSlots() as Slots;

const render = () => {
  const eventProps = {
    onVuOpen: (event: CustomEvent<VuProblemDetail>) =>
      emit("vu-open", event as CustomEvent<VuProblemDetail>),
    onVuFix: (event: CustomEvent<VuProblemDetail>) =>
      emit("vu-fix", event as CustomEvent<VuProblemDetail>),
  };
  const props = eventProps as typeof eventProps & Props;

  for (const p in vueProps) {
    const v = vueProps[p as keyof Props];
    if (v !== undefined) passed.add(p);
    if (passed.has(p)) {
      (props[p as keyof Props] as unknown) = v ?? defaults[p as keyof Props];
    }
  }

  return h("vu-problems-list", { ...attrs, ...props }, assignSlotNodes(slots));
};
</script>
<template><render v-defaults /></template>
