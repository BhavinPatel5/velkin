<script lang="ts">
export type {
  VuCounterChangeDetail,
  VuCounterClearDetail,
  VuCounterInvalidDetail,
  VuCounterSize,
} from "@velkin/ui/counter";
</script>
<script setup lang="ts">
import type { VuFormValidation } from "@velkin/ui/counter";
import { h, useSlots, reactive, useAttrs } from "vue";
import { assignSlotNodes, Slots } from "@lit-labs/vue-utils/wrapper-utils.js";
import "@velkin/ui/counter";
import {
  VuCounterChangeDetail,
  VuCounterClearDetail,
  VuCounterInvalidDetail,
  VuCounterSize,
} from "@velkin/ui/counter";

export interface Props {
  size?: VuCounterSize;
  block?: boolean;
  value?: number;
  min?: number;
  max?: number | undefined;
  step?: number;
  allowTyping?: boolean;
  allowEmpty?: boolean;
  wrap?: boolean;
  commitOnly?: boolean;
  precision?: number;
  placeholder?: string;
  label?: string;
  hint?: string;
  showErrors?: boolean;
  iconDecrease?: string;
  iconIncrease?: string;
  defaultNumber?: number;
  decreaseLabel?: string;
  increaseLabel?: string;
  ariaLabel?: string;
  holdDelay?: number;
  holdInterval?: number;
  holdAccelerate?: boolean;
  invalid?: boolean;
  validationActive?: boolean;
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
defineOptions({ name: "Counter" });

const vueProps = withDefaults(defineProps<Props>(), {
  block: undefined,
  allowTyping: undefined,
  allowEmpty: undefined,
  wrap: undefined,
  commitOnly: undefined,
  showErrors: undefined,
  holdAccelerate: undefined,
  invalid: undefined,
  validationActive: undefined,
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
  (e: "vu-change", payload: CustomEvent<VuCounterChangeDetail>): void;
  (e: "vu-clear", payload: CustomEvent<VuCounterClearDetail>): void;
  (e: "vu-invalid", payload: CustomEvent<VuCounterInvalidDetail>): void;
}>();

const slots = useSlots() as Slots;

const render = () => {
  const eventProps = {
    onVuChange: (event: CustomEvent<VuCounterChangeDetail>) => {
      if (event.target === event.currentTarget) {
        const __d = (event as CustomEvent<Record<string, unknown>>).detail;
        __velkinM0.value =
          __d != null &&
          typeof __d === "object" &&
          Object.prototype.hasOwnProperty.call(__d, "value")
            ? ((__d as Record<string, unknown>)["value"] as Props["value"])
            : undefined;
      }
      emit("vu-change", event as CustomEvent<VuCounterChangeDetail>);
    },
    onVuClear: (event: CustomEvent<VuCounterClearDetail>) =>
      emit("vu-clear", event as CustomEvent<VuCounterClearDetail>),
    onVuInvalid: (event: CustomEvent<VuCounterInvalidDetail>) =>
      emit("vu-invalid", event as CustomEvent<VuCounterInvalidDetail>),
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

  return h("vu-counter", { ...attrs, ...props }, assignSlotNodes(slots));
};
</script>
<template><render v-defaults /></template>
