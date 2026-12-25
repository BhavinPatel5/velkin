<script lang="ts">
export type { VuChatFeedbackDetail, VuChatSize, VuCodeActionDetail } from "@velkin/ui/code-block";
</script>
<script setup lang="ts">
import { h, useSlots, reactive, useAttrs } from "vue";
import { assignSlotNodes, Slots } from "@lit-labs/vue-utils/wrapper-utils.js";
import "@velkin/ui/code-block";
import { VuChatFeedbackDetail, VuChatSize, VuCodeActionDetail } from "@velkin/ui/code-block";

export interface Props {
  code?: string;
  language?: string;
  filename?: string;
  lineNumbers?: boolean;
  plain?: boolean;
  wrap?: boolean;
  showInsert?: boolean;
  showApply?: boolean;
  size?: VuChatSize;
  copyLabel?: string;
}
defineOptions({ name: "CodeBlock" });

const vueProps = withDefaults(defineProps<Props>(), {
  lineNumbers: undefined,
  plain: undefined,
  wrap: undefined,
  showInsert: undefined,
  showApply: undefined,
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
  (e: "vu-feedback", payload: CustomEvent<VuChatFeedbackDetail>): void;
  (e: "vu-insert", payload: CustomEvent<VuCodeActionDetail>): void;
  (e: "vu-apply", payload: CustomEvent<VuCodeActionDetail>): void;
}>();

const slots = useSlots() as Slots;

const render = () => {
  const eventProps = {
    onVuFeedback: (event: CustomEvent<VuChatFeedbackDetail>) =>
      emit("vu-feedback", event as CustomEvent<VuChatFeedbackDetail>),
    onVuInsert: (event: CustomEvent<VuCodeActionDetail>) =>
      emit("vu-insert", event as CustomEvent<VuCodeActionDetail>),
    onVuApply: (event: CustomEvent<VuCodeActionDetail>) =>
      emit("vu-apply", event as CustomEvent<VuCodeActionDetail>),
  };
  const props = eventProps as typeof eventProps & Props;

  for (const p in vueProps) {
    const v = vueProps[p as keyof Props];
    if (v !== undefined) passed.add(p);
    if (passed.has(p)) {
      (props[p as keyof Props] as unknown) = v ?? defaults[p as keyof Props];
    }
  }

  return h("vu-code-block", { ...attrs, ...props }, assignSlotNodes(slots));
};
</script>
<template><render v-defaults /></template>
