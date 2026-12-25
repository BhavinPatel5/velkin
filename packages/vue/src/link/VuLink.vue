<script lang="ts">
export type { VuLinkColor, VuLinkSize, VuLinkUnderline } from "@velkin/ui/link";
</script>
<script setup lang="ts">
import { h, useSlots, reactive, useAttrs } from "vue";
import { assignSlotNodes, Slots } from "@lit-labs/vue-utils/wrapper-utils.js";
import "@velkin/ui/link";
import { VuLinkColor, VuLinkSize, VuLinkUnderline } from "@velkin/ui/link";

export interface Props {
  href?: string;
  target?: string;
  rel?: string;
  download?: string | boolean | undefined;
  external?: boolean;
  underline?: VuLinkUnderline;
  color?: VuLinkColor;
  size?: VuLinkSize;
  disabled?: boolean;
}
defineOptions({ name: "Link" });

const vueProps = withDefaults(defineProps<Props>(), {
  download: undefined,
  external: undefined,
  disabled: undefined,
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

  return h("vu-link", { ...attrs, ...props }, assignSlotNodes(slots));
};
</script>
<template><render v-defaults /></template>
