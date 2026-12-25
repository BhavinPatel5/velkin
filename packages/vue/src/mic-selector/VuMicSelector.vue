<script lang="ts">
export type {
  VuMicSelectorChangeDetail,
  VuMicSelectorMuteChangeDetail,
  VuMicSelectorSize,
  VuMicSelectorStateChangeDetail,
  VuMicSelectorStreamDetail,
} from "@velkin/ui/mic-selector";
</script>
<script setup lang="ts">
import { h, useSlots, reactive, useAttrs } from "vue";
import { assignSlotNodes, Slots } from "@lit-labs/vue-utils/wrapper-utils.js";
import "@velkin/ui/mic-selector";
import {
  VuMicSelectorChangeDetail,
  VuMicSelectorMuteChangeDetail,
  VuMicSelectorSize,
  VuMicSelectorStateChangeDetail,
  VuMicSelectorStreamDetail,
} from "@velkin/ui/mic-selector";

export interface Props {
  value?: string;
  active?: boolean;
  muted?: boolean;
  disabled?: boolean;
  label?: string;
  size?: VuMicSelectorSize;
}
defineOptions({ name: "MicSelector" });

const vueProps = withDefaults(defineProps<Props>(), {
  active: undefined,
  muted: undefined,
  disabled: undefined,
});

const attrs = useAttrs();
const __velkinM0 = defineModel<Props["value"] | undefined>("value", { required: false });
const __velkinM1 = defineModel<Props["muted"] | undefined>("muted", {
  required: false,
  default: undefined,
});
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
  (e: "vu-change", payload: CustomEvent<VuMicSelectorChangeDetail>): void;
  (e: "vu-stream", payload: CustomEvent<VuMicSelectorStreamDetail>): void;
  (e: "vu-mute-change", payload: CustomEvent<VuMicSelectorMuteChangeDetail>): void;
  (e: "vu-state-change", payload: CustomEvent<VuMicSelectorStateChangeDetail>): void;
}>();

const slots = useSlots() as Slots;

const render = () => {
  const eventProps = {
    onVuChange: (event: CustomEvent<VuMicSelectorChangeDetail>) => {
      if (event.target === event.currentTarget) {
        const __d = (event as CustomEvent<Record<string, unknown>>).detail;
        __velkinM0.value =
          __d != null &&
          typeof __d === "object" &&
          Object.prototype.hasOwnProperty.call(__d, "value")
            ? ((__d as Record<string, unknown>)["value"] as Props["value"])
            : undefined;
      }
      emit("vu-change", event as CustomEvent<VuMicSelectorChangeDetail>);
    },
    onVuStream: (event: CustomEvent<VuMicSelectorStreamDetail>) =>
      emit("vu-stream", event as CustomEvent<VuMicSelectorStreamDetail>),
    onVuMuteChange: (event: CustomEvent<VuMicSelectorMuteChangeDetail>) => {
      if (event.target === event.currentTarget) {
        const __d = (event as CustomEvent<Record<string, unknown>>).detail;
        __velkinM1.value =
          __d != null &&
          typeof __d === "object" &&
          Object.prototype.hasOwnProperty.call(__d, "muted")
            ? ((__d as Record<string, unknown>)["muted"] as Props["muted"])
            : undefined;
      }
      emit("vu-mute-change", event as CustomEvent<VuMicSelectorMuteChangeDetail>);
    },
    onVuStateChange: (event: CustomEvent<VuMicSelectorStateChangeDetail>) =>
      emit("vu-state-change", event as CustomEvent<VuMicSelectorStateChangeDetail>),
  };
  const props = eventProps as typeof eventProps & Props;

  for (const p in vueProps) {
    const v = vueProps[p as keyof Props];
    if (v !== undefined) passed.add(p);
    if (passed.has(p)) {
      (props[p as keyof Props] as unknown) = v ?? defaults[p as keyof Props];
    }
  }

  if (__velkinM0.value !== undefined)
    (props as unknown as Record<string, unknown>)["value"] = __velkinM0.value;
  if (__velkinM1.value !== undefined)
    (props as unknown as Record<string, unknown>)["muted"] = __velkinM1.value;

  return h("vu-mic-selector", { ...attrs, ...props }, assignSlotNodes(slots));
};
</script>
<template><render v-defaults /></template>
