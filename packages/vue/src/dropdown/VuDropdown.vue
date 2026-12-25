<script lang="ts">
export type {
  VuDropdownAlign,
  VuDropdownOpenChangeDetail,
  VuDropdownPlacement,
  VuDropdownSelectDetail,
  VuDropdownSize,
  VuDropdownTrigger,
} from "@velkin/ui/dropdown";
</script>
<script setup lang="ts">
import { h, useSlots, reactive, useAttrs } from "vue";
import { assignSlotNodes, Slots } from "@lit-labs/vue-utils/wrapper-utils.js";
import "@velkin/ui/dropdown";
import {
  VuDropdownAlign,
  VuDropdownOpenChangeDetail,
  VuDropdownPlacement,
  VuDropdownSelectDetail,
  VuDropdownSize,
  VuDropdownTrigger,
} from "@velkin/ui/dropdown";

export interface Props {
  trigger?: VuDropdownTrigger;
  placement?: VuDropdownPlacement;
  align?: VuDropdownAlign;
  open?: boolean;
  value?: string;
  width?: string;
  size?: VuDropdownSize;
  closeOnSelect?: boolean;
  disabled?: boolean;
}
defineOptions({ name: "Dropdown" });

const vueProps = withDefaults(defineProps<Props>(), {
  open: undefined,
  closeOnSelect: undefined,
  disabled: undefined,
});

const attrs = useAttrs();
const __velkinM0 = defineModel<Props["value"] | undefined>("value", { required: false });
const __velkinM1 = defineModel<Props["open"] | undefined>("open", {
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
  (e: "vu-open-change", payload: CustomEvent<VuDropdownOpenChangeDetail>): void;
  (e: "vu-select", payload: CustomEvent<VuDropdownSelectDetail>): void;
  (e: "vu-open", payload: CustomEvent<void>): void;
  (e: "vu-close", payload: CustomEvent<void>): void;
}>();

const slots = useSlots() as Slots;

const render = () => {
  const eventProps = {
    onVuOpenChange: (event: CustomEvent<VuDropdownOpenChangeDetail>) => {
      if (event.target === event.currentTarget) {
        const __d = (event as CustomEvent<Record<string, unknown>>).detail;
        __velkinM1.value =
          __d != null &&
          typeof __d === "object" &&
          Object.prototype.hasOwnProperty.call(__d, "open")
            ? ((__d as Record<string, unknown>)["open"] as Props["open"])
            : undefined;
      }
      emit("vu-open-change", event as CustomEvent<VuDropdownOpenChangeDetail>);
    },
    onVuSelect: (event: CustomEvent<VuDropdownSelectDetail>) => {
      if (event.target === event.currentTarget) {
        const __d = (event as CustomEvent<Record<string, unknown>>).detail;
        __velkinM0.value =
          __d != null &&
          typeof __d === "object" &&
          Object.prototype.hasOwnProperty.call(__d, "value")
            ? ((__d as Record<string, unknown>)["value"] as Props["value"])
            : undefined;
      }
      emit("vu-select", event as CustomEvent<VuDropdownSelectDetail>);
    },
    onVuOpen: (event: CustomEvent<void>) => emit("vu-open", event as CustomEvent<void>),
    onVuClose: (event: CustomEvent<void>) => emit("vu-close", event as CustomEvent<void>),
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
    (props as unknown as Record<string, unknown>)["open"] = __velkinM1.value;

  return h("vu-dropdown", { ...attrs, ...props }, assignSlotNodes(slots));
};
</script>
<template><render v-defaults /></template>
