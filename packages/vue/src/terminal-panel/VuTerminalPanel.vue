<script lang="ts">
export type {
  VuTerminalInputDetail,
  VuTerminalNewDetail,
  VuTerminalProfile,
  VuTerminalSession,
  VuTerminalSessionDetail,
} from "@velkin/ui/terminal-panel";
</script>
<script setup lang="ts">
import { h, useSlots, reactive, useAttrs } from "vue";
import { assignSlotNodes, Slots } from "@lit-labs/vue-utils/wrapper-utils.js";
import "@velkin/ui/terminal-panel";
import {
  VuTerminalInputDetail,
  VuTerminalNewDetail,
  VuTerminalProfile,
  VuTerminalSession,
  VuTerminalSessionDetail,
} from "@velkin/ui/terminal-panel";

export interface Props {
  sessions?: VuTerminalSession[];
  value?: string;
  split?: string;
  profiles?: VuTerminalProfile[];
}
defineOptions({ name: "TerminalPanel" });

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
  (e: "vu-select", payload: CustomEvent<VuTerminalSessionDetail>): void;
  (e: "vu-new", payload: CustomEvent<VuTerminalNewDetail>): void;
  (e: "vu-close", payload: CustomEvent<VuTerminalSessionDetail>): void;
  (e: "vu-restart", payload: CustomEvent<VuTerminalSessionDetail>): void;
  (e: "vu-split", payload: CustomEvent<VuTerminalSessionDetail>): void;
  (e: "vu-input", payload: CustomEvent<VuTerminalInputDetail>): void;
  (e: "vu-interrupt", payload: CustomEvent<VuTerminalSessionDetail>): void;
}>();

const slots = useSlots() as Slots;

const render = () => {
  const eventProps = {
    onVuSelect: (event: CustomEvent<VuTerminalSessionDetail>) =>
      emit("vu-select", event as CustomEvent<VuTerminalSessionDetail>),
    onVuNew: (event: CustomEvent<VuTerminalNewDetail>) =>
      emit("vu-new", event as CustomEvent<VuTerminalNewDetail>),
    onVuClose: (event: CustomEvent<VuTerminalSessionDetail>) =>
      emit("vu-close", event as CustomEvent<VuTerminalSessionDetail>),
    onVuRestart: (event: CustomEvent<VuTerminalSessionDetail>) =>
      emit("vu-restart", event as CustomEvent<VuTerminalSessionDetail>),
    onVuSplit: (event: CustomEvent<VuTerminalSessionDetail>) =>
      emit("vu-split", event as CustomEvent<VuTerminalSessionDetail>),
    onVuInput: (event: CustomEvent<VuTerminalInputDetail>) =>
      emit("vu-input", event as CustomEvent<VuTerminalInputDetail>),
    onVuInterrupt: (event: CustomEvent<VuTerminalSessionDetail>) =>
      emit("vu-interrupt", event as CustomEvent<VuTerminalSessionDetail>),
  };
  const props = eventProps as typeof eventProps & Props;

  for (const p in vueProps) {
    const v = vueProps[p as keyof Props];
    if (v !== undefined) passed.add(p);
    if (passed.has(p)) {
      (props[p as keyof Props] as unknown) = v ?? defaults[p as keyof Props];
    }
  }

  return h("vu-terminal-panel", { ...attrs, ...props }, assignSlotNodes(slots));
};
</script>
<template><render v-defaults /></template>
