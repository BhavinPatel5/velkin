<script lang="ts">
export type { VuAgentSession, VuAgentSessionDetail } from "@velkin/ui/agent-sessions";
</script>
<script setup lang="ts">
import { h, useSlots, reactive, useAttrs } from "vue";
import { assignSlotNodes, Slots } from "@lit-labs/vue-utils/wrapper-utils.js";
import "@velkin/ui/agent-sessions";
import { VuAgentSession, VuAgentSessionDetail } from "@velkin/ui/agent-sessions";

export interface Props {
  sessions?: VuAgentSession[];
  value?: string;
  label?: string;
}
defineOptions({ name: "AgentSessions" });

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
  (e: "vu-select", payload: CustomEvent<VuAgentSessionDetail>): void;
  (e: "vu-stop", payload: CustomEvent<VuAgentSessionDetail>): void;
}>();

const slots = useSlots() as Slots;

const render = () => {
  const eventProps = {
    onVuSelect: (event: CustomEvent<VuAgentSessionDetail>) =>
      emit("vu-select", event as CustomEvent<VuAgentSessionDetail>),
    onVuStop: (event: CustomEvent<VuAgentSessionDetail>) =>
      emit("vu-stop", event as CustomEvent<VuAgentSessionDetail>),
  };
  const props = eventProps as typeof eventProps & Props;

  for (const p in vueProps) {
    const v = vueProps[p as keyof Props];
    if (v !== undefined) passed.add(p);
    if (passed.has(p)) {
      (props[p as keyof Props] as unknown) = v ?? defaults[p as keyof Props];
    }
  }

  return h("vu-agent-sessions", { ...attrs, ...props }, assignSlotNodes(slots));
};
</script>
<template><render v-defaults /></template>
