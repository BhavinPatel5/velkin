<script lang="ts">
export type {
  VuSearchDetail,
  VuSearchFileResult,
  VuSearchOpenDetail,
  VuSearchReplaceDetail,
} from "@velkin/ui/search-panel";
</script>
<script setup lang="ts">
import { h, useSlots, reactive, useAttrs } from "vue";
import { assignSlotNodes, Slots } from "@lit-labs/vue-utils/wrapper-utils.js";
import "@velkin/ui/search-panel";
import {
  VuSearchDetail,
  VuSearchFileResult,
  VuSearchOpenDetail,
  VuSearchReplaceDetail,
} from "@velkin/ui/search-panel";

export interface Props {
  query?: string;
  replace?: string;
  showReplace?: boolean;
  matchCase?: boolean;
  wholeWord?: boolean;
  regex?: boolean;
  results?: VuSearchFileResult[];
  searching?: boolean;
}
defineOptions({ name: "SearchPanel" });

const vueProps = withDefaults(defineProps<Props>(), {
  showReplace: undefined,
  matchCase: undefined,
  wholeWord: undefined,
  regex: undefined,
  searching: undefined,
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
  (e: "vu-search", payload: CustomEvent<VuSearchDetail>): void;
  (e: "vu-open", payload: CustomEvent<VuSearchOpenDetail>): void;
  (e: "vu-replace", payload: CustomEvent<VuSearchReplaceDetail>): void;
  (e: "vu-replace-all", payload: CustomEvent<void>): void;
}>();

const slots = useSlots() as Slots;

const render = () => {
  const eventProps = {
    onVuSearch: (event: CustomEvent<VuSearchDetail>) =>
      emit("vu-search", event as CustomEvent<VuSearchDetail>),
    onVuOpen: (event: CustomEvent<VuSearchOpenDetail>) =>
      emit("vu-open", event as CustomEvent<VuSearchOpenDetail>),
    onVuReplace: (event: CustomEvent<VuSearchReplaceDetail>) =>
      emit("vu-replace", event as CustomEvent<VuSearchReplaceDetail>),
    onVuReplaceAll: (event: CustomEvent<void>) =>
      emit("vu-replace-all", event as CustomEvent<void>),
  };
  const props = eventProps as typeof eventProps & Props;

  for (const p in vueProps) {
    const v = vueProps[p as keyof Props];
    if (v !== undefined) passed.add(p);
    if (passed.has(p)) {
      (props[p as keyof Props] as unknown) = v ?? defaults[p as keyof Props];
    }
  }

  return h("vu-search-panel", { ...attrs, ...props }, assignSlotNodes(slots));
};
</script>
<template><render v-defaults /></template>
