<script lang="ts">
export type { VuWaveformSeekDetail, VuWaveformSize } from "@velkin/ui/waveform";
</script>
<script setup lang="ts">
import { h, useSlots, reactive, useAttrs } from "vue";
import { assignSlotNodes, Slots } from "@lit-labs/vue-utils/wrapper-utils.js";
import "@velkin/ui/waveform";
import { VuWaveformSeekDetail, VuWaveformSize } from "@velkin/ui/waveform";

export interface Props {
  peaks?: number[] | null;
  currentTime?: number;
  duration?: number;
  progress?: number;
  seekable?: boolean;
  disabled?: boolean;
  level?: number;
  stream?: MediaStream | null;
  label?: string;
  size?: VuWaveformSize;
}
defineOptions({ name: "Waveform" });

const vueProps = withDefaults(defineProps<Props>(), { seekable: undefined, disabled: undefined });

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
  (e: "vu-input", payload: CustomEvent<VuWaveformSeekDetail>): void;
  (e: "vu-seek", payload: CustomEvent<VuWaveformSeekDetail>): void;
}>();

const slots = useSlots() as Slots;

const render = () => {
  const eventProps = {
    onVuInput: (event: CustomEvent<VuWaveformSeekDetail>) =>
      emit("vu-input", event as CustomEvent<VuWaveformSeekDetail>),
    onVuSeek: (event: CustomEvent<VuWaveformSeekDetail>) =>
      emit("vu-seek", event as CustomEvent<VuWaveformSeekDetail>),
  };
  const props = eventProps as typeof eventProps & Props;

  for (const p in vueProps) {
    const v = vueProps[p as keyof Props];
    if (v !== undefined) passed.add(p);
    if (passed.has(p)) {
      (props[p as keyof Props] as unknown) = v ?? defaults[p as keyof Props];
    }
  }

  return h("vu-waveform", { ...attrs, ...props }, assignSlotNodes(slots));
};
</script>
<template><render v-defaults /></template>
