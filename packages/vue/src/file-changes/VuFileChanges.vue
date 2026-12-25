<script lang="ts">
export type {
  VuChatSize,
  VuFileChange,
  VuFileChangeDetail,
  VuFileChangeScope,
} from "@velkin/ui/file-changes";
</script>
<script setup lang="ts">
import { h, useSlots, reactive, useAttrs } from "vue";
import { assignSlotNodes, Slots } from "@lit-labs/vue-utils/wrapper-utils.js";
import "@velkin/ui/file-changes";
import {
  VuChatSize,
  VuFileChange,
  VuFileChangeDetail,
  VuFileChangeScope,
} from "@velkin/ui/file-changes";

export interface Props {
  files?: VuFileChange[];
  scopes?: VuFileChangeScope[];
  scope?: string;
  reviewable?: boolean;
  heading?: string;
  size?: VuChatSize;
}
defineOptions({ name: "FileChanges" });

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
  (e: "vu-scope-change", payload: CustomEvent<{ value: string }>): void;
  (e: "vu-open", payload: CustomEvent<VuFileChangeDetail>): void;
  (e: "vu-keep", payload: CustomEvent<VuFileChangeDetail>): void;
  (e: "vu-undo", payload: CustomEvent<VuFileChangeDetail>): void;
}>();

const slots = useSlots() as Slots;

const render = () => {
  const eventProps = {
    onVuScopeChange: (event: CustomEvent<{ value: string }>) =>
      emit("vu-scope-change", event as CustomEvent<{ value: string }>),
    onVuOpen: (event: CustomEvent<VuFileChangeDetail>) =>
      emit("vu-open", event as CustomEvent<VuFileChangeDetail>),
    onVuKeep: (event: CustomEvent<VuFileChangeDetail>) =>
      emit("vu-keep", event as CustomEvent<VuFileChangeDetail>),
    onVuUndo: (event: CustomEvent<VuFileChangeDetail>) =>
      emit("vu-undo", event as CustomEvent<VuFileChangeDetail>),
  };
  const props = eventProps as typeof eventProps & Props;

  for (const p in vueProps) {
    const v = vueProps[p as keyof Props];
    if (v !== undefined) passed.add(p);
    if (passed.has(p)) {
      (props[p as keyof Props] as unknown) = v ?? defaults[p as keyof Props];
    }
  }

  return h("vu-file-changes", { ...attrs, ...props }, assignSlotNodes(slots));
};
</script>
<template><render v-defaults /></template>
