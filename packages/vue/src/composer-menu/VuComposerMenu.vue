<script lang="ts">
export type {
  VuComposerAction,
  VuComposerActionDetail,
  VuComposerMenuChangeDetail,
  VuComposerSubmenu,
} from "@velkin/ui/composer-menu";
</script>
<script setup lang="ts">
import { h, useSlots, reactive, useAttrs } from "vue";
import { assignSlotNodes, Slots } from "@lit-labs/vue-utils/wrapper-utils.js";
import "@velkin/ui/composer-menu";
import {
  VuComposerAction,
  VuComposerActionDetail,
  VuComposerMenuChangeDetail,
  VuComposerSubmenu,
} from "@velkin/ui/composer-menu";

export interface Props {
  actions?: VuComposerAction[];
  menus?: VuComposerSubmenu[];
  label?: string;
  disabled?: boolean;
}
defineOptions({ name: "ComposerMenu" });

const vueProps = withDefaults(defineProps<Props>(), { disabled: undefined });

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
  (e: "vu-action", payload: CustomEvent<VuComposerActionDetail>): void;
  (e: "vu-menu-change", payload: CustomEvent<VuComposerMenuChangeDetail>): void;
}>();

const slots = useSlots() as Slots;

const render = () => {
  const eventProps = {
    onVuAction: (event: CustomEvent<VuComposerActionDetail>) =>
      emit("vu-action", event as CustomEvent<VuComposerActionDetail>),
    onVuMenuChange: (event: CustomEvent<VuComposerMenuChangeDetail>) =>
      emit("vu-menu-change", event as CustomEvent<VuComposerMenuChangeDetail>),
  };
  const props = eventProps as typeof eventProps & Props;

  for (const p in vueProps) {
    const v = vueProps[p as keyof Props];
    if (v !== undefined) passed.add(p);
    if (passed.has(p)) {
      (props[p as keyof Props] as unknown) = v ?? defaults[p as keyof Props];
    }
  }

  return h("vu-composer-menu", { ...attrs, ...props }, assignSlotNodes(slots));
};
</script>
<template><render v-defaults /></template>
