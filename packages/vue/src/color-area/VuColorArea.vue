<script lang="ts">
export type {
  VuColorAreaChangeDetail,
  VuColorAreaChannel,
  VuColorAreaColorSpace,
} from "@velkin/ui/color-area";
</script>
<script setup lang="ts">
import type { VuFormValidation } from "@velkin/ui/color-area";
import { h, useSlots, reactive, useAttrs } from "vue";
import { assignSlotNodes, Slots } from "@lit-labs/vue-utils/wrapper-utils.js";
import "@velkin/ui/color-area";
import {
  VuColorAreaChangeDetail,
  VuColorAreaChannel,
  VuColorAreaColorSpace,
} from "@velkin/ui/color-area";

export interface Props {
  planeRenderer?: "canvas" | "css";
  value?: string;
  colorSpace?: VuColorAreaColorSpace;
  xChannel?: VuColorAreaChannel;
  yChannel?: VuColorAreaChannel;
  hue?: number;
  saturation?: number;
  brightness?: number;
  red?: number;
  green?: number;
  blue?: number;
  step?: number;
  showDots?: boolean;
  label?: string;
  showErrors?: boolean;
  validationActive?: boolean;
  invalid?: boolean;
  /** Inherited from `FormControlBase`. */
  name?: string;
  /** Inherited from `FormControlBase`. */
  defaultValue?: string;
  /** Inherited from `FormControlBase`. */
  formId?: string | null;
  /** Inherited from `FormControlBase`. */
  disabled?: boolean;
  /** Inherited from `FormControlBase`. */
  readonly?: boolean;
  /** Inherited from `FormControlBase`. */
  required?: boolean;
  /** Inherited from `FormControlBase`. */
  requiredMessage?: string;
  /** Inherited from `FormControlBase`. */
  validations?: VuFormValidation[];
}
defineOptions({ name: "ColorArea" });

const vueProps = withDefaults(defineProps<Props>(), {
  showDots: undefined,
  showErrors: undefined,
  validationActive: undefined,
  invalid: undefined,
  disabled: undefined,
  readonly: undefined,
  required: undefined,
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
  (e: "vu-input", payload: CustomEvent<VuColorAreaChangeDetail>): void;
  (e: "vu-change", payload: CustomEvent<VuColorAreaChangeDetail>): void;
  (e: "vu-invalid", payload: CustomEvent): void;
}>();

const slots = useSlots() as Slots;

const render = () => {
  const eventProps = {
    onVuInput: (event: CustomEvent<VuColorAreaChangeDetail>) =>
      emit("vu-input", event as CustomEvent<VuColorAreaChangeDetail>),
    onVuChange: (event: CustomEvent<VuColorAreaChangeDetail>) =>
      emit("vu-change", event as CustomEvent<VuColorAreaChangeDetail>),
    onVuInvalid: (event: CustomEvent) => emit("vu-invalid", event as CustomEvent),
  };
  const props = eventProps as typeof eventProps & Props;

  for (const p in vueProps) {
    const v = vueProps[p as keyof Props];
    if (v !== undefined) passed.add(p);
    if (passed.has(p)) {
      (props[p as keyof Props] as unknown) = v ?? defaults[p as keyof Props];
    }
  }

  return h("vu-color-area", { ...attrs, ...props }, assignSlotNodes(slots));
};
</script>
<template><render v-defaults /></template>
