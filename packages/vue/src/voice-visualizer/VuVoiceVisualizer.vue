<script lang="ts">
export type {
  VuVoiceVisualizerColor,
  VuVoiceVisualizerSize,
  VuVoiceVisualizerState,
} from "@velkin/ui/voice-visualizer";
</script>
<script setup lang="ts">
import { h, useSlots, reactive, useAttrs } from "vue";
import { assignSlotNodes, Slots } from "@lit-labs/vue-utils/wrapper-utils.js";
import "@velkin/ui/voice-visualizer";
import {
  VuVoiceVisualizerColor,
  VuVoiceVisualizerSize,
  VuVoiceVisualizerState,
} from "@velkin/ui/voice-visualizer";

export interface Props {
  state?: VuVoiceVisualizerState;
  level?: number;
  stream?: MediaStream | null;
  size?: VuVoiceVisualizerSize;
  color?: VuVoiceVisualizerColor;
  label?: string;
}
defineOptions({ name: "VoiceVisualizer" });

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

const slots = useSlots() as Slots;

const render = () => {
  const eventProps = {};
  const props = eventProps as typeof eventProps & Props;

  for (const p in vueProps) {
    const v = vueProps[p as keyof Props];
    if (v !== undefined) passed.add(p);
    if (passed.has(p)) {
      (props[p as keyof Props] as unknown) = v ?? defaults[p as keyof Props];
    }
  }

  return h("vu-voice-visualizer", { ...attrs, ...props }, assignSlotNodes(slots));
};
</script>
<template><render v-defaults /></template>
