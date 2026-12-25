<script lang="ts">
export type { VuSessionStatusValue } from "@velkin/ui/session-status";
</script>
<script setup lang="ts">
import type { VuSessionState } from "@velkin/ui/session-status";
import { h, useSlots, reactive, useAttrs } from "vue";
import { assignSlotNodes, Slots } from "@lit-labs/vue-utils/wrapper-utils.js";
import "@velkin/ui/session-status";
import { VuSessionStatusValue } from "@velkin/ui/session-status";

export interface Props {
  status?: VuSessionState;
  label?: string;
  startedAt?: number | null;
  endedAt?: number | null;
  stoppable?: boolean;
}
defineOptions({ name: "SessionStatus" });

const vueProps = withDefaults(defineProps<Props>(), { stoppable: undefined });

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
  (e: "vu-stop", payload: CustomEvent<void>): void;
}>();

const slots = useSlots() as Slots;

const render = () => {
  const eventProps = {
    onVuStop: (event: CustomEvent<void>) => emit("vu-stop", event as CustomEvent<void>),
  };
  const props = eventProps as typeof eventProps & Props;

  for (const p in vueProps) {
    const v = vueProps[p as keyof Props];
    if (v !== undefined) passed.add(p);
    if (passed.has(p)) {
      (props[p as keyof Props] as unknown) = v ?? defaults[p as keyof Props];
    }
  }

  return h("vu-session-status", { ...attrs, ...props }, assignSlotNodes(slots));
};
</script>
<template><render v-defaults /></template>
