<script lang="ts">
export type {
  VuSplitPaneCollapseDetail,
  VuSplitPaneOrientation,
  VuSplitPanePrimary,
  VuSplitPaneResizeDetail,
  VuSplitPaneUnit,
} from "@velkin/ui/split-pane";
</script>
<script setup lang="ts">
import { h, useSlots, reactive, useAttrs } from "vue";
import { assignSlotNodes, Slots } from "@lit-labs/vue-utils/wrapper-utils.js";
import "@velkin/ui/split-pane";
import {
  VuSplitPaneCollapseDetail,
  VuSplitPaneOrientation,
  VuSplitPanePrimary,
  VuSplitPaneResizeDetail,
  VuSplitPaneUnit,
} from "@velkin/ui/split-pane";

export interface Props {
  orientation?: VuSplitPaneOrientation;
  size?: number;
  min?: number;
  max?: number;
  unit?: VuSplitPaneUnit;
  primary?: VuSplitPanePrimary;
  collapsible?: boolean;
  collapsed?: boolean;
  label?: string;
  disabled?: boolean;
}
defineOptions({ name: "SplitPane" });

const vueProps = withDefaults(defineProps<Props>(), {
  collapsible: undefined,
  collapsed: undefined,
  disabled: undefined,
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
  (e: "vu-resize", payload: CustomEvent<VuSplitPaneResizeDetail>): void;
  (e: "vu-collapse-change", payload: CustomEvent<VuSplitPaneCollapseDetail>): void;
}>();

const slots = useSlots() as Slots;

const render = () => {
  const eventProps = {
    onVuResize: (event: CustomEvent<VuSplitPaneResizeDetail>) =>
      emit("vu-resize", event as CustomEvent<VuSplitPaneResizeDetail>),
    onVuCollapseChange: (event: CustomEvent<VuSplitPaneCollapseDetail>) =>
      emit("vu-collapse-change", event as CustomEvent<VuSplitPaneCollapseDetail>),
  };
  const props = eventProps as typeof eventProps & Props;

  for (const p in vueProps) {
    const v = vueProps[p as keyof Props];
    if (v !== undefined) passed.add(p);
    if (passed.has(p)) {
      (props[p as keyof Props] as unknown) = v ?? defaults[p as keyof Props];
    }
  }

  return h("vu-split-pane", { ...attrs, ...props }, assignSlotNodes(slots));
};
</script>
<template><render v-defaults /></template>
