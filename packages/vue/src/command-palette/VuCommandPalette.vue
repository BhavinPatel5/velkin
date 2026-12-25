<script lang="ts">
export type {
  VuCommandItem,
  VuCommandPaletteOpenDetail,
  VuCommandSelectDetail,
} from "@velkin/ui/command-palette";
</script>
<script setup lang="ts">
import { h, useSlots, reactive, useAttrs } from "vue";
import { assignSlotNodes, Slots } from "@lit-labs/vue-utils/wrapper-utils.js";
import "@velkin/ui/command-palette";
import {
  VuCommandItem,
  VuCommandPaletteOpenDetail,
  VuCommandSelectDetail,
} from "@velkin/ui/command-palette";

export interface Props {
  items?: VuCommandItem[];
  open?: boolean;
  hotkey?: string;
  placeholder?: string;
  label?: string;
}
defineOptions({ name: "CommandPalette" });

const vueProps = withDefaults(defineProps<Props>(), { open: undefined });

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
  (e: "vu-select", payload: CustomEvent<VuCommandSelectDetail>): void;
  (e: "vu-open-change", payload: CustomEvent<VuCommandPaletteOpenDetail>): void;
}>();

const slots = useSlots() as Slots;

const render = () => {
  const eventProps = {
    onVuSelect: (event: CustomEvent<VuCommandSelectDetail>) =>
      emit("vu-select", event as CustomEvent<VuCommandSelectDetail>),
    onVuOpenChange: (event: CustomEvent<VuCommandPaletteOpenDetail>) =>
      emit("vu-open-change", event as CustomEvent<VuCommandPaletteOpenDetail>),
  };
  const props = eventProps as typeof eventProps & Props;

  for (const p in vueProps) {
    const v = vueProps[p as keyof Props];
    if (v !== undefined) passed.add(p);
    if (passed.has(p)) {
      (props[p as keyof Props] as unknown) = v ?? defaults[p as keyof Props];
    }
  }

  return h("vu-command-palette", { ...attrs, ...props }, assignSlotNodes(slots));
};
</script>
<template><render v-defaults /></template>
