<script lang="ts">
export type {
  VuMeterColor,
  VuMeterSegment,
  VuMeterSize,
  VuMeterValueFormat,
} from "@velkin/ui/meter";
</script>
<script setup lang="ts">
import { h, useSlots, reactive, useAttrs } from "vue";
import { assignSlotNodes, Slots } from "@lit-labs/vue-utils/wrapper-utils.js";
import "@velkin/ui/meter";
import { VuMeterColor, VuMeterSegment, VuMeterSize, VuMeterValueFormat } from "@velkin/ui/meter";

export interface Props {
  value?: number;
  min?: number;
  max?: number;
  label?: string;
  valueText?: string;
  valueFormat?: VuMeterValueFormat;
  low?: number | undefined;
  high?: number | undefined;
  optimum?: number | undefined;
  segments?: VuMeterSegment[];
  color?: VuMeterColor;
  size?: VuMeterSize;
  withoutHeader?: boolean;
  withoutLegend?: boolean;
}
defineOptions({ name: "Meter" });

const vueProps = withDefaults(defineProps<Props>(), {
  withoutHeader: undefined,
  withoutLegend: undefined,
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

const slots = useSlots() as Slots;

const render = () => {
  const eventProps = {};
  const props = eventProps as typeof eventProps & Props;

  for (const p in vueProps) {
    const v = vueProps[p as keyof Props];
    if (v !== undefined) passed.add(p);
    if (passed.has(p)) {
      (props[p as keyof Props] as unknown) = v ?? defaults[p as keyof Props];
    }
  }

  return h("vu-meter", { ...attrs, ...props }, assignSlotNodes(slots));
};
</script>
<template><render v-defaults /></template>
