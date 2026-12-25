<script lang="ts">
export type {
  VuEmojiPickerChangeDetail,
  VuEmojiPickerData,
  VuEmojiPickerRecentDetail,
  VuEmojiPickerSize,
  VuEmojiPickerSkinToneDetail,
  VuEmojiPickerVariant,
  VuEmojiSkinTone,
} from "@velkin/ui/emoji-picker";
</script>
<script setup lang="ts">
import { h, useSlots, reactive, useAttrs } from "vue";
import { assignSlotNodes, Slots } from "@lit-labs/vue-utils/wrapper-utils.js";
import "@velkin/ui/emoji-picker";
import {
  VuEmojiPickerChangeDetail,
  VuEmojiPickerData,
  VuEmojiPickerRecentDetail,
  VuEmojiPickerSize,
  VuEmojiPickerSkinToneDetail,
  VuEmojiPickerVariant,
  VuEmojiSkinTone,
} from "@velkin/ui/emoji-picker";

export interface Props {
  skinTone?: VuEmojiSkinTone;
  recent?: string[];
  recentLimit?: number;
  storageKey?: string;
  data?: VuEmojiPickerData | null;
  columns?: number;
  size?: VuEmojiPickerSize;
  variant?: VuEmojiPickerVariant;
  searchPlaceholder?: string;
}
defineOptions({ name: "EmojiPicker" });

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
  (e: "vu-change", payload: CustomEvent<VuEmojiPickerChangeDetail>): void;
  (e: "vu-recent-change", payload: CustomEvent<VuEmojiPickerRecentDetail>): void;
  (e: "vu-skin-tone-change", payload: CustomEvent<VuEmojiPickerSkinToneDetail>): void;
}>();

const slots = useSlots() as Slots;

const render = () => {
  const eventProps = {
    onVuChange: (event: CustomEvent<VuEmojiPickerChangeDetail>) =>
      emit("vu-change", event as CustomEvent<VuEmojiPickerChangeDetail>),
    onVuRecentChange: (event: CustomEvent<VuEmojiPickerRecentDetail>) =>
      emit("vu-recent-change", event as CustomEvent<VuEmojiPickerRecentDetail>),
    onVuSkinToneChange: (event: CustomEvent<VuEmojiPickerSkinToneDetail>) =>
      emit("vu-skin-tone-change", event as CustomEvent<VuEmojiPickerSkinToneDetail>),
  };
  const props = eventProps as typeof eventProps & Props;

  for (const p in vueProps) {
    const v = vueProps[p as keyof Props];
    if (v !== undefined) passed.add(p);
    if (passed.has(p)) {
      (props[p as keyof Props] as unknown) = v ?? defaults[p as keyof Props];
    }
  }

  return h("vu-emoji-picker", { ...attrs, ...props }, assignSlotNodes(slots));
};
</script>
<template><render v-defaults /></template>
