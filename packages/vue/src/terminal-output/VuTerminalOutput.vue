<script lang="ts">
export type {
  VuChatSize,
  VuTerminalCommandDetail,
  VuTerminalStatus,
} from "@velkin/ui/terminal-output";
</script>
<script setup lang="ts">
import { h, useSlots, reactive, useAttrs } from "vue";
import { assignSlotNodes, Slots } from "@lit-labs/vue-utils/wrapper-utils.js";
import "@velkin/ui/terminal-output";
import { VuChatSize, VuTerminalCommandDetail, VuTerminalStatus } from "@velkin/ui/terminal-output";

export interface Props {
  command?: string;
  output?: string;
  status?: VuTerminalStatus;
  exitCode?: number | null;
  cwd?: string;
  duration?: string;
  open?: boolean;
  size?: VuChatSize;
  allowAlways?: boolean;
}
defineOptions({ name: "TerminalOutput" });

const vueProps = withDefaults(defineProps<Props>(), { open: undefined, allowAlways: undefined });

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
  (e: "vu-approve", payload: CustomEvent<VuTerminalCommandDetail>): void;
  (e: "vu-reject", payload: CustomEvent<VuTerminalCommandDetail>): void;
  (e: "vu-stop", payload: CustomEvent<VuTerminalCommandDetail>): void;
}>();

const slots = useSlots() as Slots;

const render = () => {
  const eventProps = {
    onVuApprove: (event: CustomEvent<VuTerminalCommandDetail>) =>
      emit("vu-approve", event as CustomEvent<VuTerminalCommandDetail>),
    onVuReject: (event: CustomEvent<VuTerminalCommandDetail>) =>
      emit("vu-reject", event as CustomEvent<VuTerminalCommandDetail>),
    onVuStop: (event: CustomEvent<VuTerminalCommandDetail>) =>
      emit("vu-stop", event as CustomEvent<VuTerminalCommandDetail>),
  };
  const props = eventProps as typeof eventProps & Props;

  for (const p in vueProps) {
    const v = vueProps[p as keyof Props];
    if (v !== undefined) passed.add(p);
    if (passed.has(p)) {
      (props[p as keyof Props] as unknown) = v ?? defaults[p as keyof Props];
    }
  }

  return h("vu-terminal-output", { ...attrs, ...props }, assignSlotNodes(slots));
};
</script>
<template><render v-defaults /></template>
