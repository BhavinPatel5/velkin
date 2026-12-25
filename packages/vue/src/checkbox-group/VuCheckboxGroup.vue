<script lang="ts">
export type {
  VuCheckboxGroupChangeDetail,
  VuCheckboxGroupOrientation,
  VuCheckboxGroupValidationErrorDetail,
  VuCheckboxSize,
  VuCheckboxVariant,
} from "@velkin/ui/checkbox-group";
</script>
<script setup lang="ts">
import type { VuFormValidation } from "@velkin/ui/checkbox-group";
import { h, useSlots, reactive, useAttrs } from "vue";
import { assignSlotNodes, Slots } from "@lit-labs/vue-utils/wrapper-utils.js";
import "@velkin/ui/checkbox-group";
import {
  VuCheckboxGroupChangeDetail,
  VuCheckboxGroupOrientation,
  VuCheckboxGroupValidationErrorDetail,
  VuCheckboxSize,
  VuCheckboxVariant,
} from "@velkin/ui/checkbox-group";

export interface Props {
  orientation?: VuCheckboxGroupOrientation;
  columns?: number;
  variant?: VuCheckboxVariant;
  legend?: string;
  label?: string;
  hint?: string;
  ariaLabel?: string;
  size?: VuCheckboxSize;
  disabled?: boolean;
  readonly?: boolean;
  required?: boolean;
  requiredMessage?: string;
  showErrors?: boolean;
  validationActive?: boolean;
  invalid?: boolean;
  values?: string[] | undefined;
  /** Inherited from `FormControlBase`. */
  name?: string;
  /** Inherited from `FormControlBase`. */
  defaultValue?: string;
  /** Inherited from `FormControlBase`. */
  formId?: string | null;
  /** Inherited from `FormControlBase`. */
  validations?: VuFormValidation[];
}
defineOptions({ name: "CheckboxGroup" });

const vueProps = withDefaults(defineProps<Props>(), {
  disabled: undefined,
  readonly: undefined,
  required: undefined,
  showErrors: undefined,
  validationActive: undefined,
  invalid: undefined,
});

const attrs = useAttrs();
const __velkinM0 = defineModel<Props["values"] | undefined>("values", { required: false });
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
  (e: "vu-change", payload: CustomEvent<VuCheckboxGroupChangeDetail>): void;
  (e: "vu-invalid", payload: CustomEvent<VuCheckboxGroupValidationErrorDetail>): void;
}>();

const slots = useSlots() as Slots;

const render = () => {
  const eventProps = {
    onVuChange: (event: CustomEvent<VuCheckboxGroupChangeDetail>) => {
      if (event.target === event.currentTarget) {
        const __d = (event as CustomEvent<Record<string, unknown>>).detail;
        __velkinM0.value =
          __d != null &&
          typeof __d === "object" &&
          Object.prototype.hasOwnProperty.call(__d, "values")
            ? ((__d as Record<string, unknown>)["values"] as Props["values"])
            : undefined;
      }
      emit("vu-change", event as CustomEvent<VuCheckboxGroupChangeDetail>);
    },
    onVuInvalid: (event: CustomEvent<VuCheckboxGroupValidationErrorDetail>) =>
      emit("vu-invalid", event as CustomEvent<VuCheckboxGroupValidationErrorDetail>),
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
    (props as unknown as Record<string, unknown>)["values"] = __velkinM0.value;

  return h("vu-checkbox-group", { ...attrs, ...props }, assignSlotNodes(slots));
};
</script>
<template><render v-defaults /></template>
