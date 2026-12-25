<script lang="ts">
export type { VuAppbarPlacement, VuAppbarSize } from "@velkin/ui/appbar";
</script>
<script setup lang="ts">
import { h, useSlots, reactive, useAttrs } from "vue";
import { assignSlotNodes, Slots } from "@lit-labs/vue-utils/wrapper-utils.js";
import "@velkin/ui/appbar";
import { VuAppbarPlacement, VuAppbarSize } from "@velkin/ui/appbar";

export interface Props {
  size?: VuAppbarSize;
  placement?: VuAppbarPlacement;
  sticky?: boolean;
  condense?: boolean;
  autohide?: boolean;
}
defineOptions({ name: "Appbar" });

const vueProps = withDefaults(defineProps<Props>(), {
  sticky: undefined,
  condense: undefined,
  autohide: undefined,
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

  return h("vu-appbar", { ...attrs, ...props }, assignSlotNodes(slots));
};
</script>
<template><render v-defaults /></template>
