<script lang="ts">
export type {
  VuRadioChangeDetail,
  VuRadioSize,
  VuRadioValidationErrorDetail,
  VuRadioValueClearedDetail,
  VuRadioVariant,
} from "@velkin/ui/radio";
</script>
<script setup lang="ts">
import type { VuFormValidation } from "@velkin/ui/radio";
import { h, useSlots, reactive, useAttrs } from "vue";
import { assignSlotNodes, Slots } from "@lit-labs/vue-utils/wrapper-utils.js";
import "@velkin/ui/radio";
import {
  VuRadioChangeDetail,
  VuRadioSize,
  VuRadioValidationErrorDetail,
  VuRadioValueClearedDetail,
  VuRadioVariant,
} from "@velkin/ui/radio";

export interface Props {
  label?: string;
  hint?: string;
  value?: string;
  size?: VuRadioSize;
  variant?: VuRadioVariant;
  icon?: string;
  description?: string;
  ariaLabel?: string;
  defaultChecked?: boolean;
  showErrors?: boolean;
  validationActive?: boolean;
  invalid?: boolean;
  checked?: boolean;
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
defineOptions({ name: "Radio" });

const vueProps = withDefaults(defineProps<Props>(), {
  defaultChecked: undefined,
  showErrors: undefined,
  validationActive: undefined,
  invalid: undefined,
  checked: undefined,
  disabled: undefined,
  readonly: undefined,
  required: undefined,
});

const attrs = useAttrs();
const __velkinM0 = defineModel<Props["checked"] | undefined>("checked", {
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
  (e: "vu-change", payload: CustomEvent<VuRadioChangeDetail>): void;
  (e: "vu-invalid", payload: CustomEvent<VuRadioValidationErrorDetail>): void;
  (e: "vu-clear", payload: CustomEvent<VuRadioValueClearedDetail>): void;
}>();

const slots = useSlots() as Slots;

const render = () => {
  const eventProps = {
    onVuChange: (event: CustomEvent<VuRadioChangeDetail>) => {
      if (event.target === event.currentTarget) {
        const __d = (event as CustomEvent<Record<string, unknown>>).detail;
        __velkinM0.value =
          __d != null &&
          typeof __d === "object" &&
          Object.prototype.hasOwnProperty.call(__d, "checked")
            ? ((__d as Record<string, unknown>)["checked"] as Props["checked"])
            : undefined;
      }
      emit("vu-change", event as CustomEvent<VuRadioChangeDetail>);
    },
    onVuInvalid: (event: CustomEvent<VuRadioValidationErrorDetail>) =>
      emit("vu-invalid", event as CustomEvent<VuRadioValidationErrorDetail>),
    onVuClear: (event: CustomEvent<VuRadioValueClearedDetail>) =>
      emit("vu-clear", event as CustomEvent<VuRadioValueClearedDetail>),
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
    (props as unknown as Record<string, unknown>)["checked"] = __velkinM0.value;

  return h("vu-radio", { ...attrs, ...props }, assignSlotNodes(slots));
};
</script>
<template><render v-defaults /></template>
