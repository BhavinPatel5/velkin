<script lang="ts">
export type {
  VuRangeChangeDetail,
  VuRangeClearDetail,
  VuRangeInvalidDetail,
  VuRangeSize,
} from "@velkin/ui/range";
</script>
<script setup lang="ts">
import type { VuFormValidation } from "@velkin/ui/range";
import { h, useSlots, reactive, useAttrs } from "vue";
import { assignSlotNodes, Slots } from "@lit-labs/vue-utils/wrapper-utils.js";
import "@velkin/ui/range";
import {
  VuRangeChangeDetail,
  VuRangeClearDetail,
  VuRangeInvalidDetail,
  VuRangeSize,
} from "@velkin/ui/range";

export interface Props {
  size?: VuRangeSize;
  block?: boolean;
  from?: number;
  to?: number;
  min?: number;
  max?: number;
  step?: number;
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
defineOptions({ name: "Range" });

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
const __velkinM0 = defineModel<Props["from"] | undefined>("from", { required: false });
const __velkinM1 = defineModel<Props["to"] | undefined>("to", { required: false });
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
  (e: "vu-change", payload: CustomEvent<VuRangeChangeDetail>): void;
  (e: "vu-invalid", payload: CustomEvent<VuRangeInvalidDetail>): void;
  (e: "vu-clear", payload: CustomEvent<VuRangeClearDetail>): void;
}>();

const slots = useSlots() as Slots;

const render = () => {
  const eventProps = {
    onVuChange: (event: CustomEvent<VuRangeChangeDetail>) => {
      if (event.target === event.currentTarget) {
        const __d = (event as CustomEvent<Record<string, unknown>>).detail;
        __velkinM0.value =
          __d != null &&
          typeof __d === "object" &&
          Object.prototype.hasOwnProperty.call(__d, "from")
            ? ((__d as Record<string, unknown>)["from"] as Props["from"])
            : undefined;
        __velkinM1.value =
          __d != null && typeof __d === "object" && Object.prototype.hasOwnProperty.call(__d, "to")
            ? ((__d as Record<string, unknown>)["to"] as Props["to"])
            : undefined;
      }
      emit("vu-change", event as CustomEvent<VuRangeChangeDetail>);
    },
    onVuInvalid: (event: CustomEvent<VuRangeInvalidDetail>) =>
      emit("vu-invalid", event as CustomEvent<VuRangeInvalidDetail>),
    onVuClear: (event: CustomEvent<VuRangeClearDetail>) =>
      emit("vu-clear", event as CustomEvent<VuRangeClearDetail>),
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
    (props as unknown as Record<string, unknown>)["from"] = __velkinM0.value;
  if (__velkinM1.value !== undefined)
    (props as unknown as Record<string, unknown>)["to"] = __velkinM1.value;

  return h("vu-range", { ...attrs, ...props }, assignSlotNodes(slots));
};
</script>
<template><render v-defaults /></template>
