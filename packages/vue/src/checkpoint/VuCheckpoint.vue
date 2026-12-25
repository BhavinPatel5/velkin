<script lang="ts">
export type { VuCheckpointRestoreDetail } from "@velkin/ui/checkpoint";
</script>
<script setup lang="ts">
import { h, useSlots, reactive, useAttrs } from "vue";
import { assignSlotNodes, Slots } from "@lit-labs/vue-utils/wrapper-utils.js";
import "@velkin/ui/checkpoint";
import { VuCheckpointRestoreDetail } from "@velkin/ui/checkpoint";

export interface Props {
  value?: string;
  label?: string;
  time?: string;
  detail?: string;
  restorable?: boolean;
  restored?: boolean;
  undone?: boolean;
  confirm?: boolean;
}
defineOptions({ name: "Checkpoint" });

const vueProps = withDefaults(defineProps<Props>(), {
  restorable: undefined,
  restored: undefined,
  undone: undefined,
  confirm: undefined,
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
  (e: "vu-redo", payload: CustomEvent<VuCheckpointRestoreDetail>): void;
  (e: "vu-restore", payload: CustomEvent<VuCheckpointRestoreDetail>): void;
}>();

const slots = useSlots() as Slots;

const render = () => {
  const eventProps = {
    onVuRedo: (event: CustomEvent<VuCheckpointRestoreDetail>) =>
      emit("vu-redo", event as CustomEvent<VuCheckpointRestoreDetail>),
    onVuRestore: (event: CustomEvent<VuCheckpointRestoreDetail>) =>
      emit("vu-restore", event as CustomEvent<VuCheckpointRestoreDetail>),
  };
  const props = eventProps as typeof eventProps & Props;

  for (const p in vueProps) {
    const v = vueProps[p as keyof Props];
    if (v !== undefined) passed.add(p);
    if (passed.has(p)) {
      (props[p as keyof Props] as unknown) = v ?? defaults[p as keyof Props];
    }
  }

  return h("vu-checkpoint", { ...attrs, ...props }, assignSlotNodes(slots));
};
</script>
<template><render v-defaults /></template>
