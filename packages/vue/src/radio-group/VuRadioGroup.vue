<script lang="ts">
export type {
  VuRadioGroupChangeDetail,
  VuRadioGroupOrientation,
  VuRadioGroupValidationErrorDetail,
  VuRadioSize,
  VuRadioVariant,
} from "@velkin/ui/radio-group";
</script>
<script setup lang="ts">
import type { VuFormValidation } from "@velkin/ui/radio-group";
import { h, useSlots, reactive, useAttrs } from "vue";
import { assignSlotNodes, Slots } from "@lit-labs/vue-utils/wrapper-utils.js";
import "@velkin/ui/radio-group";
import {
  VuRadioGroupChangeDetail,
  VuRadioGroupOrientation,
  VuRadioGroupValidationErrorDetail,
  VuRadioSize,
  VuRadioVariant,
} from "@velkin/ui/radio-group";

export interface Props {
  orientation?: VuRadioGroupOrientation;
  columns?: number;
  variant?: VuRadioVariant;
  legend?: string;
  label?: string;
  hint?: string;
  ariaLabel?: string;
  size?: VuRadioSize;
  disabled?: boolean;
  readonly?: boolean;
  required?: boolean;
  requiredMessage?: string;
  showErrors?: boolean;
  validationActive?: boolean;
  invalid?: boolean;
  value?: string | null | undefined;
  /** Inherited from `FormControlBase`. */
  name?: string;
  /** Inherited from `FormControlBase`. */
  defaultValue?: string;
  /** Inherited from `FormControlBase`. */
  formId?: string | null;
  /** Inherited from `FormControlBase`. */
  validations?: VuFormValidation[];
}
defineOptions({ name: "RadioGroup" });

const vueProps = withDefaults(defineProps<Props>(), {
  disabled: undefined,
  readonly: undefined,
  required: undefined,
  showErrors: undefined,
  validationActive: undefined,
  invalid: undefined,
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
  (e: "vu-change", payload: CustomEvent<VuRadioGroupChangeDetail>): void;
  (e: "vu-invalid", payload: CustomEvent<VuRadioGroupValidationErrorDetail>): void;
}>();

const slots = useSlots() as Slots;

const render = () => {
  const eventProps = {
    onVuChange: (event: CustomEvent<VuRadioGroupChangeDetail>) => {
      if (event.target === event.currentTarget) {
        const __d = (event as CustomEvent<Record<string, unknown>>).detail;
        __velkinM0.value =
          __d != null &&
          typeof __d === "object" &&
          Object.prototype.hasOwnProperty.call(__d, "value")
            ? ((__d as Record<string, unknown>)["value"] as Props["value"])
            : undefined;
      }
      emit("vu-change", event as CustomEvent<VuRadioGroupChangeDetail>);
    },
    onVuInvalid: (event: CustomEvent<VuRadioGroupValidationErrorDetail>) =>
      emit("vu-invalid", event as CustomEvent<VuRadioGroupValidationErrorDetail>),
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

  return h("vu-radio-group", { ...attrs, ...props }, assignSlotNodes(slots));
};
</script>
<template><render v-defaults /></template>
