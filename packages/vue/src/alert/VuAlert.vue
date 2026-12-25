<script lang="ts">
export type {
  VuAlertCloseDetail,
  VuAlertColor,
  VuAlertSize,
  VuAlertVariant,
} from "@velkin/ui/alert";
</script>
<script setup lang="ts">
import { h, useSlots, reactive, useAttrs } from "vue";
import { assignSlotNodes, Slots } from "@lit-labs/vue-utils/wrapper-utils.js";
import "@velkin/ui/alert";
import { VuAlertCloseDetail, VuAlertColor, VuAlertSize, VuAlertVariant } from "@velkin/ui/alert";

export interface Props {
  color?: VuAlertColor;
  variant?: VuAlertVariant;
  size?: VuAlertSize;
  heading?: string;
  message?: string;
  icon?: string | null;
  closable?: boolean;
  closeLabel?: string;
}
defineOptions({ name: "Alert" });

const vueProps = withDefaults(defineProps<Props>(), { closable: undefined });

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
  (e: "vu-close", payload: CustomEvent<VuAlertCloseDetail>): void;
}>();

const slots = useSlots() as Slots;

const render = () => {
  const eventProps = {
    onVuClose: (event: CustomEvent<VuAlertCloseDetail>) =>
      emit("vu-close", event as CustomEvent<VuAlertCloseDetail>),
  };
  const props = eventProps as typeof eventProps & Props;

  for (const p in vueProps) {
    const v = vueProps[p as keyof Props];
    if (v !== undefined) passed.add(p);
    if (passed.has(p)) {
      (props[p as keyof Props] as unknown) = v ?? defaults[p as keyof Props];
    }
  }

  return h("vu-alert", { ...attrs, ...props }, assignSlotNodes(slots));
};
</script>
<template><render v-defaults /></template>
