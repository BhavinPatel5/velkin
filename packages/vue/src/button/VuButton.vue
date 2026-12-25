<script lang="ts">
export type {
  VuButtonColor,
  VuButtonHoldDetail,
  VuButtonRadius,
  VuButtonSize,
  VuButtonType,
  VuButtonVariant,
} from "@velkin/ui/button";
</script>
<script setup lang="ts">
import { h, useSlots, reactive, useAttrs } from "vue";
import { assignSlotNodes, Slots } from "@lit-labs/vue-utils/wrapper-utils.js";
import "@velkin/ui/button";
import {
  VuButtonColor,
  VuButtonHoldDetail,
  VuButtonRadius,
  VuButtonSize,
  VuButtonType,
  VuButtonVariant,
} from "@velkin/ui/button";

export interface Props {
  variant?: VuButtonVariant;
  color?: VuButtonColor;
  size?: VuButtonSize;
  radius?: VuButtonRadius;
  type?: VuButtonType;
  name?: string;
  value?: string;
  form?: string;
  disabled?: boolean;
  loading?: boolean;
  block?: boolean;
  iconOnly?: boolean;
  label?: string;
  pressed?: boolean;
  hold?: number;
  attached?: "first" | "middle" | "last" | "only" | undefined;
  axis?: "horizontal" | "vertical" | undefined;
  radio?: boolean;
  toggle?: boolean;
  radioTabStop?: boolean;
  popupExpanded?: boolean | null;
  innerTabIndex?: number | null;
  innerRole?: string | null;
  popupType?: "" | "true" | "dialog" | "menu" | "listbox";
}
defineOptions({ name: "Button" });

const vueProps = withDefaults(defineProps<Props>(), {
  disabled: undefined,
  loading: undefined,
  block: undefined,
  iconOnly: undefined,
  pressed: undefined,
  radio: undefined,
  toggle: undefined,
  radioTabStop: undefined,
  popupExpanded: undefined,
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
  (e: "click", payload: MouseEvent): void;
  (e: "vu-hold", payload: CustomEvent<VuButtonHoldDetail>): void;
}>();

const slots = useSlots() as Slots;

const render = () => {
  const eventProps = {
    onClick: (event: MouseEvent) => emit("click", event as MouseEvent),
    onVuHold: (event: CustomEvent<VuButtonHoldDetail>) =>
      emit("vu-hold", event as CustomEvent<VuButtonHoldDetail>),
  };
  const props = eventProps as typeof eventProps & Props;

  for (const p in vueProps) {
    const v = vueProps[p as keyof Props];
    if (v !== undefined) passed.add(p);
    if (passed.has(p)) {
      (props[p as keyof Props] as unknown) = v ?? defaults[p as keyof Props];
    }
  }

  return h("vu-button", { ...attrs, ...props }, assignSlotNodes(slots));
};
</script>
<template><render v-defaults /></template>
