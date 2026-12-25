<script lang="ts">
export type {
  VuIntegration,
  VuIntegrationDetail,
  VuIntegrationToggleDetail,
} from "@velkin/ui/integration-list";
</script>
<script setup lang="ts">
import { h, useSlots, reactive, useAttrs } from "vue";
import { assignSlotNodes, Slots } from "@lit-labs/vue-utils/wrapper-utils.js";
import "@velkin/ui/integration-list";
import {
  VuIntegration,
  VuIntegrationDetail,
  VuIntegrationToggleDetail,
} from "@velkin/ui/integration-list";

export interface Props {
  items?: VuIntegration[];
  heading?: string;
  addLabel?: string;
  readonly?: boolean;
}
defineOptions({ name: "IntegrationList" });

const vueProps = withDefaults(defineProps<Props>(), { readonly: undefined });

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
  (e: "vu-toggle", payload: CustomEvent<VuIntegrationToggleDetail>): void;
  (e: "vu-sign-in", payload: CustomEvent<VuIntegrationDetail>): void;
  (e: "vu-retry", payload: CustomEvent<VuIntegrationDetail>): void;
  (e: "vu-edit", payload: CustomEvent<VuIntegrationDetail>): void;
  (e: "vu-remove", payload: CustomEvent<VuIntegrationDetail>): void;
  (e: "vu-add", payload: CustomEvent<void>): void;
}>();

const slots = useSlots() as Slots;

const render = () => {
  const eventProps = {
    onVuToggle: (event: CustomEvent<VuIntegrationToggleDetail>) =>
      emit("vu-toggle", event as CustomEvent<VuIntegrationToggleDetail>),
    onVuSignIn: (event: CustomEvent<VuIntegrationDetail>) =>
      emit("vu-sign-in", event as CustomEvent<VuIntegrationDetail>),
    onVuRetry: (event: CustomEvent<VuIntegrationDetail>) =>
      emit("vu-retry", event as CustomEvent<VuIntegrationDetail>),
    onVuEdit: (event: CustomEvent<VuIntegrationDetail>) =>
      emit("vu-edit", event as CustomEvent<VuIntegrationDetail>),
    onVuRemove: (event: CustomEvent<VuIntegrationDetail>) =>
      emit("vu-remove", event as CustomEvent<VuIntegrationDetail>),
    onVuAdd: (event: CustomEvent<void>) => emit("vu-add", event as CustomEvent<void>),
  };
  const props = eventProps as typeof eventProps & Props;

  for (const p in vueProps) {
    const v = vueProps[p as keyof Props];
    if (v !== undefined) passed.add(p);
    if (passed.has(p)) {
      (props[p as keyof Props] as unknown) = v ?? defaults[p as keyof Props];
    }
  }

  return h("vu-integration-list", { ...attrs, ...props }, assignSlotNodes(slots));
};
</script>
<template><render v-defaults /></template>
