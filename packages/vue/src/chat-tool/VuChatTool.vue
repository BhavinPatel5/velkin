<script lang="ts">
export type {
  VuChatOpenChangeDetail,
  VuChatSize,
  VuChatToolDecisionDetail,
  VuChatToolStatus,
} from "@velkin/ui/chat-tool";
</script>
<script setup lang="ts">
import { h, useSlots, reactive, useAttrs } from "vue";
import { assignSlotNodes, Slots } from "@lit-labs/vue-utils/wrapper-utils.js";
import "@velkin/ui/chat-tool";
import {
  VuChatOpenChangeDetail,
  VuChatSize,
  VuChatToolDecisionDetail,
  VuChatToolStatus,
} from "@velkin/ui/chat-tool";

export interface Props {
  name?: string;
  description?: string;
  status?: VuChatToolStatus;
  input?: unknown;
  output?: unknown;
  errorText?: string;
  open?: boolean;
  approveLabel?: string;
  rejectLabel?: string;
  allowAlways?: boolean;
  startedAt?: number | null;
  endedAt?: number | null;
  size?: VuChatSize;
}
defineOptions({ name: "ChatTool" });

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
  (e: "vu-approve", payload: CustomEvent<VuChatToolDecisionDetail>): void;
  (e: "vu-reject", payload: CustomEvent<VuChatToolDecisionDetail>): void;
  (e: "vu-open-change", payload: CustomEvent<VuChatOpenChangeDetail>): void;
}>();

const slots = useSlots() as Slots;

const render = () => {
  const eventProps = {
    onVuApprove: (event: CustomEvent<VuChatToolDecisionDetail>) =>
      emit("vu-approve", event as CustomEvent<VuChatToolDecisionDetail>),
    onVuReject: (event: CustomEvent<VuChatToolDecisionDetail>) =>
      emit("vu-reject", event as CustomEvent<VuChatToolDecisionDetail>),
    onVuOpenChange: (event: CustomEvent<VuChatOpenChangeDetail>) =>
      emit("vu-open-change", event as CustomEvent<VuChatOpenChangeDetail>),
  };
  const props = eventProps as typeof eventProps & Props;

  for (const p in vueProps) {
    const v = vueProps[p as keyof Props];
    if (v !== undefined) passed.add(p);
    if (passed.has(p)) {
      (props[p as keyof Props] as unknown) = v ?? defaults[p as keyof Props];
    }
  }

  return h("vu-chat-tool", { ...attrs, ...props }, assignSlotNodes(slots));
};
</script>
<template><render v-defaults /></template>
