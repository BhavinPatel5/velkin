<script lang="ts">
export type {
  VuPreviewDevice,
  VuPreviewDeviceDetail,
  VuPreviewNavigateDetail,
} from "@velkin/ui/preview-panel";
</script>
<script setup lang="ts">
import { h, useSlots, reactive, useAttrs } from "vue";
import { assignSlotNodes, Slots } from "@lit-labs/vue-utils/wrapper-utils.js";
import "@velkin/ui/preview-panel";
import {
  VuPreviewDevice,
  VuPreviewDeviceDetail,
  VuPreviewNavigateDetail,
} from "@velkin/ui/preview-panel";

export interface Props {
  src?: string;
  url?: string;
  label?: string;
  device?: VuPreviewDevice;
  loading?: boolean;
  canGoBack?: boolean;
  canGoForward?: boolean;
  readonly?: boolean;
  sandbox?: string;
}
defineOptions({ name: "PreviewPanel" });

const vueProps = withDefaults(defineProps<Props>(), {
  loading: undefined,
  canGoBack: undefined,
  canGoForward: undefined,
  readonly: undefined,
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
  (e: "vu-navigate", payload: CustomEvent<VuPreviewNavigateDetail>): void;
  (e: "vu-reload", payload: CustomEvent<void>): void;
  (e: "vu-back", payload: CustomEvent<void>): void;
  (e: "vu-forward", payload: CustomEvent<void>): void;
  (e: "vu-device-change", payload: CustomEvent<VuPreviewDeviceDetail>): void;
}>();

const slots = useSlots() as Slots;

const render = () => {
  const eventProps = {
    onVuNavigate: (event: CustomEvent<VuPreviewNavigateDetail>) =>
      emit("vu-navigate", event as CustomEvent<VuPreviewNavigateDetail>),
    onVuReload: (event: CustomEvent<void>) => emit("vu-reload", event as CustomEvent<void>),
    onVuBack: (event: CustomEvent<void>) => emit("vu-back", event as CustomEvent<void>),
    onVuForward: (event: CustomEvent<void>) => emit("vu-forward", event as CustomEvent<void>),
    onVuDeviceChange: (event: CustomEvent<VuPreviewDeviceDetail>) =>
      emit("vu-device-change", event as CustomEvent<VuPreviewDeviceDetail>),
  };
  const props = eventProps as typeof eventProps & Props;

  for (const p in vueProps) {
    const v = vueProps[p as keyof Props];
    if (v !== undefined) passed.add(p);
    if (passed.has(p)) {
      (props[p as keyof Props] as unknown) = v ?? defaults[p as keyof Props];
    }
  }

  return h("vu-preview-panel", { ...attrs, ...props }, assignSlotNodes(slots));
};
</script>
<template><render v-defaults /></template>
