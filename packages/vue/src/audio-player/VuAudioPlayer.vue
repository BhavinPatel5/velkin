<script lang="ts">
export type {
  VuAudioPlayerErrorDetail,
  VuAudioPlayerLayout,
  VuAudioPlayerPlaybackDetail,
  VuAudioPlayerPreload,
  VuAudioPlayerRateDetail,
  VuAudioPlayerSeekDetail,
  VuAudioPlayerVariant,
  VuAudioPlayerVolumeDetail,
} from "@velkin/ui/audio-player";
</script>
<script setup lang="ts">
import { h, useSlots, reactive, useAttrs } from "vue";
import { assignSlotNodes, Slots } from "@lit-labs/vue-utils/wrapper-utils.js";
import "@velkin/ui/audio-player";
import {
  VuAudioPlayerErrorDetail,
  VuAudioPlayerLayout,
  VuAudioPlayerPlaybackDetail,
  VuAudioPlayerPreload,
  VuAudioPlayerRateDetail,
  VuAudioPlayerSeekDetail,
  VuAudioPlayerVariant,
  VuAudioPlayerVolumeDetail,
} from "@velkin/ui/audio-player";

export interface Props {
  src?: string;
  heading?: string;
  artist?: string;
  label?: string;
  layout?: VuAudioPlayerLayout;
  variant?: VuAudioPlayerVariant;
  peaks?: number[] | null;
  loadPeaks?: boolean;
  duration?: number;
  preload?: VuAudioPlayerPreload;
  loop?: boolean;
  volume?: number;
  muted?: boolean;
  playbackRate?: number;
  rates?: number[];
}
defineOptions({ name: "AudioPlayer" });

const vueProps = withDefaults(defineProps<Props>(), {
  loadPeaks: undefined,
  loop: undefined,
  muted: undefined,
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
  (e: "vu-load", payload: CustomEvent<VuAudioPlayerPlaybackDetail>): void;
  (e: "vu-play", payload: CustomEvent<VuAudioPlayerPlaybackDetail>): void;
  (e: "vu-pause", payload: CustomEvent<VuAudioPlayerPlaybackDetail>): void;
  (e: "vu-ended", payload: CustomEvent<VuAudioPlayerPlaybackDetail>): void;
  (e: "vu-time-update", payload: CustomEvent<VuAudioPlayerPlaybackDetail>): void;
  (e: "vu-seek", payload: CustomEvent<VuAudioPlayerSeekDetail>): void;
  (e: "vu-volume-change", payload: CustomEvent<VuAudioPlayerVolumeDetail>): void;
  (e: "vu-rate-change", payload: CustomEvent<VuAudioPlayerRateDetail>): void;
  (e: "vu-error", payload: CustomEvent<VuAudioPlayerErrorDetail>): void;
}>();

const slots = useSlots() as Slots;

const render = () => {
  const eventProps = {
    onVuLoad: (event: CustomEvent<VuAudioPlayerPlaybackDetail>) =>
      emit("vu-load", event as CustomEvent<VuAudioPlayerPlaybackDetail>),
    onVuPlay: (event: CustomEvent<VuAudioPlayerPlaybackDetail>) =>
      emit("vu-play", event as CustomEvent<VuAudioPlayerPlaybackDetail>),
    onVuPause: (event: CustomEvent<VuAudioPlayerPlaybackDetail>) =>
      emit("vu-pause", event as CustomEvent<VuAudioPlayerPlaybackDetail>),
    onVuEnded: (event: CustomEvent<VuAudioPlayerPlaybackDetail>) =>
      emit("vu-ended", event as CustomEvent<VuAudioPlayerPlaybackDetail>),
    onVuTimeUpdate: (event: CustomEvent<VuAudioPlayerPlaybackDetail>) =>
      emit("vu-time-update", event as CustomEvent<VuAudioPlayerPlaybackDetail>),
    onVuSeek: (event: CustomEvent<VuAudioPlayerSeekDetail>) =>
      emit("vu-seek", event as CustomEvent<VuAudioPlayerSeekDetail>),
    onVuVolumeChange: (event: CustomEvent<VuAudioPlayerVolumeDetail>) =>
      emit("vu-volume-change", event as CustomEvent<VuAudioPlayerVolumeDetail>),
    onVuRateChange: (event: CustomEvent<VuAudioPlayerRateDetail>) =>
      emit("vu-rate-change", event as CustomEvent<VuAudioPlayerRateDetail>),
    onVuError: (event: CustomEvent<VuAudioPlayerErrorDetail>) =>
      emit("vu-error", event as CustomEvent<VuAudioPlayerErrorDetail>),
  };
  const props = eventProps as typeof eventProps & Props;

  for (const p in vueProps) {
    const v = vueProps[p as keyof Props];
    if (v !== undefined) passed.add(p);
    if (passed.has(p)) {
      (props[p as keyof Props] as unknown) = v ?? defaults[p as keyof Props];
    }
  }

  return h("vu-audio-player", { ...attrs, ...props }, assignSlotNodes(slots));
};
</script>
<template><render v-defaults /></template>
