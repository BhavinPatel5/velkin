<script lang="ts">
export type { VuScmCommitDetail, VuScmFile, VuScmFileDetail } from "@velkin/ui/source-control";
</script>
<script setup lang="ts">
import { h, useSlots, reactive, useAttrs } from "vue";
import { assignSlotNodes, Slots } from "@lit-labs/vue-utils/wrapper-utils.js";
import "@velkin/ui/source-control";
import { VuScmCommitDetail, VuScmFile, VuScmFileDetail } from "@velkin/ui/source-control";

export interface Props {
  branch?: string;
  ahead?: number;
  behind?: number;
  message?: string;
  staged?: VuScmFile[];
  changes?: VuScmFile[];
  generating?: boolean;
}
defineOptions({ name: "SourceControl" });

const vueProps = withDefaults(defineProps<Props>(), { generating: undefined });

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
  (e: "vu-commit", payload: CustomEvent<VuScmCommitDetail>): void;
  (e: "vu-generate", payload: CustomEvent<void>): void;
  (e: "vu-stage", payload: CustomEvent<VuScmFileDetail>): void;
  (e: "vu-unstage", payload: CustomEvent<VuScmFileDetail>): void;
  (e: "vu-open", payload: CustomEvent<VuScmFileDetail>): void;
  (e: "vu-branch", payload: CustomEvent<void>): void;
  (e: "vu-sync", payload: CustomEvent<void>): void;
}>();

const slots = useSlots() as Slots;

const render = () => {
  const eventProps = {
    onVuCommit: (event: CustomEvent<VuScmCommitDetail>) =>
      emit("vu-commit", event as CustomEvent<VuScmCommitDetail>),
    onVuGenerate: (event: CustomEvent<void>) => emit("vu-generate", event as CustomEvent<void>),
    onVuStage: (event: CustomEvent<VuScmFileDetail>) =>
      emit("vu-stage", event as CustomEvent<VuScmFileDetail>),
    onVuUnstage: (event: CustomEvent<VuScmFileDetail>) =>
      emit("vu-unstage", event as CustomEvent<VuScmFileDetail>),
    onVuOpen: (event: CustomEvent<VuScmFileDetail>) =>
      emit("vu-open", event as CustomEvent<VuScmFileDetail>),
    onVuBranch: (event: CustomEvent<void>) => emit("vu-branch", event as CustomEvent<void>),
    onVuSync: (event: CustomEvent<void>) => emit("vu-sync", event as CustomEvent<void>),
  };
  const props = eventProps as typeof eventProps & Props;

  for (const p in vueProps) {
    const v = vueProps[p as keyof Props];
    if (v !== undefined) passed.add(p);
    if (passed.has(p)) {
      (props[p as keyof Props] as unknown) = v ?? defaults[p as keyof Props];
    }
  }

  return h("vu-source-control", { ...attrs, ...props }, assignSlotNodes(slots));
};
</script>
<template><render v-defaults /></template>
