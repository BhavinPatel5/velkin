<script lang="ts">
export type {
  VuSliderChangeDetail,
  VuSliderClearDetail,
  VuSliderInvalidDetail,
  VuSliderSize,
} from "@velkin/ui/slider";
</script>
<script setup lang="ts">
import type { VuFormValidation } from "@velkin/ui/slider";
import { h, useSlots, reactive, useAttrs } from "vue";
import { assignSlotNodes, Slots } from "@lit-labs/vue-utils/wrapper-utils.js";
import "@velkin/ui/slider";
import {
  VuSliderChangeDetail,
  VuSliderClearDetail,
  VuSliderInvalidDetail,
  VuSliderSize,
} from "@velkin/ui/slider";

export interface Props {
  size?: VuSliderSize;
  block?: boolean;
  min?: number;
  max?: number;
  step?: number;
  value?: number;
  displayValue?: number;
  label?: string;
  hint?: string;
  prefix?: string;
  suffix?: string;
  showValue?: boolean;
  commitOnly?: boolean;
  ariaLabel?: string;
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
defineOptions({ name: "Slider" });

const vueProps = withDefaults(defineProps<Props>(), {
  block: undefined,
  showValue: undefined,
  commitOnly: undefined,
  showErrors: undefined,
  validationActive: undefined,
  invalid: undefined,
  disabled: undefined,
  readonly: undefined,
  required: undefined,
});

const attrs = useAttrs();
const __velkinM0 = defineModel<Props["value"] | undefined>("value", { required: false });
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
  (e: "vu-change", payload: CustomEvent<VuSliderChangeDetail>): void;
  (e: "vu-invalid", payload: CustomEvent<VuSliderInvalidDetail>): void;
  (e: "vu-clear", payload: CustomEvent<VuSliderClearDetail>): void;
}>();

const slots = useSlots() as Slots;

const render = () => {
  const eventProps = {
    onVuChange: (event: CustomEvent<VuSliderChangeDetail>) => {
      if (event.target === event.currentTarget) {
        const __d = (event as CustomEvent<Record<string, unknown>>).detail;
        __velkinM0.value =
          __d != null &&
          typeof __d === "object" &&
          Object.prototype.hasOwnProperty.call(__d, "value")
            ? ((__d as Record<string, unknown>)["value"] as Props["value"])
            : undefined;
      }
      emit("vu-change", event as CustomEvent<VuSliderChangeDetail>);
    },
    onVuInvalid: (event: CustomEvent<VuSliderInvalidDetail>) =>
      emit("vu-invalid", event as CustomEvent<VuSliderInvalidDetail>),
    onVuClear: (event: CustomEvent<VuSliderClearDetail>) =>
      emit("vu-clear", event as CustomEvent<VuSliderClearDetail>),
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

  return h("vu-slider", { ...attrs, ...props }, assignSlotNodes(slots));
};
</script>
<template><render v-defaults /></template>
