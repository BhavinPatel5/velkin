<script lang="ts">
export type {
  VuChatComposerChangeDetail,
  VuChatComposerCommandDetail,
  VuChatComposerContextDetail,
  VuChatComposerStatus,
  VuChatContextItem,
  VuChatSize,
  VuChatSubmitDetail,
  VuComposerSuggestion,
} from "@velkin/ui/chat-composer";
</script>
<script setup lang="ts">
import { h, useSlots, reactive, useAttrs } from "vue";
import { assignSlotNodes, Slots } from "@lit-labs/vue-utils/wrapper-utils.js";
import "@velkin/ui/chat-composer";
import {
  VuChatComposerChangeDetail,
  VuChatComposerCommandDetail,
  VuChatComposerContextDetail,
  VuChatComposerStatus,
  VuChatContextItem,
  VuChatSize,
  VuChatSubmitDetail,
  VuComposerSuggestion,
} from "@velkin/ui/chat-composer";

export interface Props {
  value?: string | undefined;
  defaultValue?: string;
  placeholder?: string;
  disabled?: boolean;
  status?: VuChatComposerStatus;
  submitOnEnter?: boolean;
  size?: VuChatSize;
  sendLabel?: string;
  stopLabel?: string;
  mentions?: VuComposerSuggestion[];
  commands?: VuComposerSuggestion[];
  context?: VuChatContextItem[];
}
defineOptions({ name: "ChatComposer" });

const vueProps = withDefaults(defineProps<Props>(), {
  disabled: undefined,
  submitOnEnter: undefined,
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
  (e: "vu-change", payload: CustomEvent<VuChatComposerChangeDetail>): void;
  (e: "vu-submit", payload: CustomEvent<VuChatSubmitDetail>): void;
  (e: "vu-stop", payload: CustomEvent<Record<string, never>>): void;
  (e: "vu-context-change", payload: CustomEvent<VuChatComposerContextDetail>): void;
  (e: "vu-command", payload: CustomEvent<VuChatComposerCommandDetail>): void;
  (e: "vu-clear", payload: CustomEvent<Record<string, never>>): void;
}>();

const slots = useSlots() as Slots;

const render = () => {
  const eventProps = {
    onVuChange: (event: CustomEvent<VuChatComposerChangeDetail>) =>
      emit("vu-change", event as CustomEvent<VuChatComposerChangeDetail>),
    onVuSubmit: (event: CustomEvent<VuChatSubmitDetail>) =>
      emit("vu-submit", event as CustomEvent<VuChatSubmitDetail>),
    onVuStop: (event: CustomEvent<Record<string, never>>) =>
      emit("vu-stop", event as CustomEvent<Record<string, never>>),
    onVuContextChange: (event: CustomEvent<VuChatComposerContextDetail>) =>
      emit("vu-context-change", event as CustomEvent<VuChatComposerContextDetail>),
    onVuCommand: (event: CustomEvent<VuChatComposerCommandDetail>) =>
      emit("vu-command", event as CustomEvent<VuChatComposerCommandDetail>),
    onVuClear: (event: CustomEvent<Record<string, never>>) =>
      emit("vu-clear", event as CustomEvent<Record<string, never>>),
  };
  const props = eventProps as typeof eventProps & Props;

  for (const p in vueProps) {
    const v = vueProps[p as keyof Props];
    if (v !== undefined) passed.add(p);
    if (passed.has(p)) {
      (props[p as keyof Props] as unknown) = v ?? defaults[p as keyof Props];
    }
  }

  return h("vu-chat-composer", { ...attrs, ...props }, assignSlotNodes(slots));
};
</script>
<template><render v-defaults /></template>
