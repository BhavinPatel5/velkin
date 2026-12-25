<script lang="ts">
export type { VuVoiceStatus } from "@velkin/ui/voice-input";
</script>
<script setup lang="ts">
import { h, useSlots, reactive, useAttrs } from "vue";
import { assignSlotNodes, Slots } from "@lit-labs/vue-utils/wrapper-utils.js";
import "@velkin/ui/voice-input";
import { VuVoiceStatus } from "@velkin/ui/voice-input";

export interface Props {
  status?: VuVoiceStatus;
  level?: number;
  transcript?: string;
  startedAt?: number | null;
  errorText?: string;
  label?: string;
}
defineOptions({ name: "VoiceInput" });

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
  (e: "vu-start", payload: CustomEvent<void>): void;
  (e: "vu-stop", payload: CustomEvent<void>): void;
  (e: "vu-cancel", payload: CustomEvent<void>): void;
}>();

const slots = useSlots() as Slots;

const render = () => {
  const eventProps = {
    onVuStart: (event: CustomEvent<void>) => emit("vu-start", event as CustomEvent<void>),
    onVuStop: (event: CustomEvent<void>) => emit("vu-stop", event as CustomEvent<void>),
    onVuCancel: (event: CustomEvent<void>) => emit("vu-cancel", event as CustomEvent<void>),
  };
  const props = eventProps as typeof eventProps & Props;

  for (const p in vueProps) {
    const v = vueProps[p as keyof Props];
    if (v !== undefined) passed.add(p);
    if (passed.has(p)) {
      (props[p as keyof Props] as unknown) = v ?? defaults[p as keyof Props];
    }
  }

  return h("vu-voice-input", { ...attrs, ...props }, assignSlotNodes(slots));
};
</script>
<template><render v-defaults /></template>
