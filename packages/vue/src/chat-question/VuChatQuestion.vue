<script lang="ts">
export type {
  VuChatQuestionAnswerDetail,
  VuChatQuestionAnswers,
  VuChatQuestionChangeDetail,
  VuChatQuestionCompleteDetail,
  VuChatQuestionItem,
  VuChatQuestionOption,
  VuChatQuestionStatus,
  VuChatQuestionStepDetail,
} from "@velkin/ui/chat-question";
</script>
<script setup lang="ts">
import { h, useSlots, reactive, useAttrs } from "vue";
import { assignSlotNodes, Slots } from "@lit-labs/vue-utils/wrapper-utils.js";
import "@velkin/ui/chat-question";
import {
  VuChatQuestionAnswerDetail,
  VuChatQuestionAnswers,
  VuChatQuestionChangeDetail,
  VuChatQuestionCompleteDetail,
  VuChatQuestionItem,
  VuChatQuestionOption,
  VuChatQuestionStatus,
  VuChatQuestionStepDetail,
} from "@velkin/ui/chat-question";

export interface Props {
  question?: string;
  detail?: string;
  options?: VuChatQuestionOption[];
  multiple?: boolean;
  allowOther?: boolean;
  skippable?: boolean;
  status?: VuChatQuestionStatus;
  answer?: string[];
  questions?: VuChatQuestionItem[];
  answers?: VuChatQuestionAnswers;
  step?: number | undefined;
  closable?: boolean;
  closeLabel?: string;
}
defineOptions({ name: "ChatQuestion" });

const vueProps = withDefaults(defineProps<Props>(), {
  multiple: undefined,
  allowOther: undefined,
  skippable: undefined,
  closable: undefined,
});

const attrs = useAttrs();
const __velkinM0 = defineModel<Props["answers"] | undefined>("answers", { required: false });
const __velkinM1 = defineModel<Props["step"] | undefined>("step", { required: false });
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
  (e: "vu-answer", payload: CustomEvent<VuChatQuestionAnswerDetail>): void;
  (e: "vu-skip", payload: CustomEvent<void>): void;
  (e: "vu-change", payload: CustomEvent<VuChatQuestionChangeDetail>): void;
  (e: "vu-step-change", payload: CustomEvent<VuChatQuestionStepDetail>): void;
  (e: "vu-complete", payload: CustomEvent<VuChatQuestionCompleteDetail>): void;
  (e: "vu-close", payload: CustomEvent<void>): void;
}>();

const slots = useSlots() as Slots;

const render = () => {
  const eventProps = {
    onVuAnswer: (event: CustomEvent<VuChatQuestionAnswerDetail>) =>
      emit("vu-answer", event as CustomEvent<VuChatQuestionAnswerDetail>),
    onVuSkip: (event: CustomEvent<void>) => emit("vu-skip", event as CustomEvent<void>),
    onVuChange: (event: CustomEvent<VuChatQuestionChangeDetail>) => {
      if (event.target === event.currentTarget) {
        const __d = (event as CustomEvent<Record<string, unknown>>).detail;
        __velkinM0.value =
          __d != null &&
          typeof __d === "object" &&
          Object.prototype.hasOwnProperty.call(__d, "answers")
            ? ((__d as Record<string, unknown>)["answers"] as Props["answers"])
            : undefined;
      }
      emit("vu-change", event as CustomEvent<VuChatQuestionChangeDetail>);
    },
    onVuStepChange: (event: CustomEvent<VuChatQuestionStepDetail>) => {
      if (event.target === event.currentTarget) {
        const __d = (event as CustomEvent<Record<string, unknown>>).detail;
        __velkinM1.value =
          __d != null &&
          typeof __d === "object" &&
          Object.prototype.hasOwnProperty.call(__d, "step")
            ? ((__d as Record<string, unknown>)["step"] as Props["step"])
            : undefined;
      }
      emit("vu-step-change", event as CustomEvent<VuChatQuestionStepDetail>);
    },
    onVuComplete: (event: CustomEvent<VuChatQuestionCompleteDetail>) =>
      emit("vu-complete", event as CustomEvent<VuChatQuestionCompleteDetail>),
    onVuClose: (event: CustomEvent<void>) => emit("vu-close", event as CustomEvent<void>),
  };
  const props = eventProps as typeof eventProps & Props;

  for (const p in vueProps) {
    const v = vueProps[p as keyof Props];
    if (v !== undefined) passed.add(p);
    if (passed.has(p)) {
      (props[p as keyof Props] as unknown) = v ?? defaults[p as keyof Props];
    }
  }

  if (__velkinM0.value !== undefined)
    (props as unknown as Record<string, unknown>)["answers"] = __velkinM0.value;
  if (__velkinM1.value !== undefined)
    (props as unknown as Record<string, unknown>)["step"] = __velkinM1.value;

  return h("vu-chat-question", { ...attrs, ...props }, assignSlotNodes(slots));
};
</script>
<template><render v-defaults /></template>
