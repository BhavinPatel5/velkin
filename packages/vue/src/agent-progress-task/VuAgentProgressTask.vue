<script lang="ts">
export type {
  VuAgentProgressSize,
  VuAgentTaskChangeDetail,
  VuAgentTaskStatus,
} from "@velkin/ui/agent-progress-task";
</script>
<script setup lang="ts">
import { h, useSlots, reactive, useAttrs } from "vue";
import { assignSlotNodes, Slots } from "@lit-labs/vue-utils/wrapper-utils.js";
import "@velkin/ui/agent-progress-task";
import {
  VuAgentProgressSize,
  VuAgentTaskChangeDetail,
  VuAgentTaskStatus,
} from "@velkin/ui/agent-progress-task";

export interface Props {
  status?: VuAgentTaskStatus;
  heading?: string;
  activeLabel?: string;
  description?: string;
  elapsed?: string;
  size?: VuAgentProgressSize;
}
defineOptions({ name: "AgentProgressTask" });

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
  (e: "vu-agent-task-change", payload: CustomEvent<VuAgentTaskChangeDetail>): void;
}>();

const slots = useSlots() as Slots;

const render = () => {
  const eventProps = {
    onVuAgentTaskChange: (event: CustomEvent<VuAgentTaskChangeDetail>) =>
      emit("vu-agent-task-change", event as CustomEvent<VuAgentTaskChangeDetail>),
  };
  const props = eventProps as typeof eventProps & Props;

  for (const p in vueProps) {
    const v = vueProps[p as keyof Props];
    if (v !== undefined) passed.add(p);
    if (passed.has(p)) {
      (props[p as keyof Props] as unknown) = v ?? defaults[p as keyof Props];
    }
  }

  return h("vu-agent-progress-task", { ...attrs, ...props }, assignSlotNodes(slots));
};
</script>
<template><render v-defaults /></template>
