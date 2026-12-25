<script lang="ts">
export type {
  VuAppLayoutPanelChangeDetail,
  VuAppLayoutPanelResizeDetail,
  VuAppLayoutSheet,
} from "@velkin/ui/app-layout";
</script>
<script setup lang="ts">
import { h, useSlots, reactive, useAttrs } from "vue";
import { assignSlotNodes, Slots } from "@lit-labs/vue-utils/wrapper-utils.js";
import "@velkin/ui/app-layout";
import {
  VuAppLayoutPanelChangeDetail,
  VuAppLayoutPanelResizeDetail,
  VuAppLayoutSheet,
} from "@velkin/ui/app-layout";

export interface Props {
  sidebarOpen?: boolean;
  asideOpen?: boolean;
  sheet?: VuAppLayoutSheet;
  resizable?: boolean;
  sidebarSize?: number;
  sidebarMin?: number;
  sidebarMax?: number;
  asideSize?: number;
  asideMin?: number;
  asideMax?: number;
  breakpoint?: number;
  asideBreakpoint?: number;
  hotkey?: string;
  sidebarLabel?: string;
  asideLabel?: string;
  skipLabel?: string;
}
defineOptions({ name: "AppLayout" });

const vueProps = withDefaults(defineProps<Props>(), {
  sidebarOpen: undefined,
  asideOpen: undefined,
  resizable: undefined,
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
  (e: "vu-panel-change", payload: CustomEvent<VuAppLayoutPanelChangeDetail>): void;
  (e: "vu-panel-resize", payload: CustomEvent<VuAppLayoutPanelResizeDetail>): void;
}>();

const slots = useSlots() as Slots;

const render = () => {
  const eventProps = {
    onVuPanelChange: (event: CustomEvent<VuAppLayoutPanelChangeDetail>) =>
      emit("vu-panel-change", event as CustomEvent<VuAppLayoutPanelChangeDetail>),
    onVuPanelResize: (event: CustomEvent<VuAppLayoutPanelResizeDetail>) =>
      emit("vu-panel-resize", event as CustomEvent<VuAppLayoutPanelResizeDetail>),
  };
  const props = eventProps as typeof eventProps & Props;

  for (const p in vueProps) {
    const v = vueProps[p as keyof Props];
    if (v !== undefined) passed.add(p);
    if (passed.has(p)) {
      (props[p as keyof Props] as unknown) = v ?? defaults[p as keyof Props];
    }
  }

  return h("vu-app-layout", { ...attrs, ...props }, assignSlotNodes(slots));
};
</script>
<template><render v-defaults /></template>
