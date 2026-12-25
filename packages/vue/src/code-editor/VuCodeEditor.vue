<script lang="ts">
export type {
  VuEditorCursorDetail,
  VuEditorInlineEditDetail,
  VuEditorInputDetail,
  VuEditorLineChange,
  VuEditorSuggestionDetail,
} from "@velkin/ui/code-editor";
</script>
<script setup lang="ts">
import { h, useSlots, reactive, useAttrs } from "vue";
import { assignSlotNodes, Slots } from "@lit-labs/vue-utils/wrapper-utils.js";
import "@velkin/ui/code-editor";
import {
  VuEditorCursorDetail,
  VuEditorInlineEditDetail,
  VuEditorInputDetail,
  VuEditorLineChange,
  VuEditorSuggestionDetail,
} from "@velkin/ui/code-editor";

export interface Props {
  value?: string;
  language?: string;
  label?: string;
  readonly?: boolean;
  lineNumbers?: boolean;
  changes?: VuEditorLineChange[];
  suggestion?: string;
  tabSize?: number;
  inlineEditHotkey?: string;
}
defineOptions({ name: "CodeEditor" });

const vueProps = withDefaults(defineProps<Props>(), {
  readonly: undefined,
  lineNumbers: undefined,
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
  (e: "vu-input", payload: CustomEvent<VuEditorInputDetail>): void;
  (e: "vu-cursor", payload: CustomEvent<VuEditorCursorDetail>): void;
  (e: "vu-accept-suggestion", payload: CustomEvent<VuEditorSuggestionDetail>): void;
  (e: "vu-dismiss-suggestion", payload: CustomEvent<void>): void;
  (e: "vu-inline-edit", payload: CustomEvent<VuEditorInlineEditDetail>): void;
}>();

const slots = useSlots() as Slots;

const render = () => {
  const eventProps = {
    onVuInput: (event: CustomEvent<VuEditorInputDetail>) =>
      emit("vu-input", event as CustomEvent<VuEditorInputDetail>),
    onVuCursor: (event: CustomEvent<VuEditorCursorDetail>) =>
      emit("vu-cursor", event as CustomEvent<VuEditorCursorDetail>),
    onVuAcceptSuggestion: (event: CustomEvent<VuEditorSuggestionDetail>) =>
      emit("vu-accept-suggestion", event as CustomEvent<VuEditorSuggestionDetail>),
    onVuDismissSuggestion: (event: CustomEvent<void>) =>
      emit("vu-dismiss-suggestion", event as CustomEvent<void>),
    onVuInlineEdit: (event: CustomEvent<VuEditorInlineEditDetail>) =>
      emit("vu-inline-edit", event as CustomEvent<VuEditorInlineEditDetail>),
  };
  const props = eventProps as typeof eventProps & Props;

  for (const p in vueProps) {
    const v = vueProps[p as keyof Props];
    if (v !== undefined) passed.add(p);
    if (passed.has(p)) {
      (props[p as keyof Props] as unknown) = v ?? defaults[p as keyof Props];
    }
  }

  return h("vu-code-editor", { ...attrs, ...props }, assignSlotNodes(slots));
};
</script>
<template><render v-defaults /></template>
