<script lang="ts">
export type {
  VuColorSliderChangeDetail,
  VuColorSliderChannel,
  VuColorSliderColorSpace,
  VuColorSliderOrientation,
} from "@velkin/ui/color-slider";
</script>
<script setup lang="ts">
import type { VuFormValidation } from "@velkin/ui/color-slider";
import { h, useSlots, reactive, useAttrs } from "vue";
import { assignSlotNodes, Slots } from "@lit-labs/vue-utils/wrapper-utils.js";
import "@velkin/ui/color-slider";
import {
  VuColorSliderChangeDetail,
  VuColorSliderChannel,
  VuColorSliderColorSpace,
  VuColorSliderOrientation,
} from "@velkin/ui/color-slider";

export interface Props {
  channel?: VuColorSliderChannel;
  value?: string;
  colorSpace?: "" | VuColorSliderColorSpace;
  orientation?: VuColorSliderOrientation;
  step?: number;
  baseColor?: string;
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
defineOptions({ name: "ColorSlider" });

const vueProps = withDefaults(defineProps<Props>(), {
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
  (e: "vu-input", payload: CustomEvent<VuColorSliderChangeDetail>): void;
  (e: "vu-change", payload: CustomEvent<VuColorSliderChangeDetail>): void;
  (e: "vu-invalid", payload: CustomEvent): void;
}>();

const slots = useSlots() as Slots;

const render = () => {
  const eventProps = {
    onVuInput: (event: CustomEvent<VuColorSliderChangeDetail>) =>
      emit("vu-input", event as CustomEvent<VuColorSliderChangeDetail>),
    onVuChange: (event: CustomEvent<VuColorSliderChangeDetail>) =>
      emit("vu-change", event as CustomEvent<VuColorSliderChangeDetail>),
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

  return h("vu-color-slider", { ...attrs, ...props }, assignSlotNodes(slots));
};
</script>
<template><render v-defaults /></template>
