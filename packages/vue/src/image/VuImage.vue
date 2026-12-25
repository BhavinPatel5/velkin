<script lang="ts">
export type {
  VuImageDecoding,
  VuImageFit,
  VuImageLoadDetail,
  VuImageLoading,
} from "@velkin/ui/image";
</script>
<script setup lang="ts">
import { h, useSlots, reactive, useAttrs } from "vue";
import { assignSlotNodes, Slots } from "@lit-labs/vue-utils/wrapper-utils.js";
import "@velkin/ui/image";
import { VuImageDecoding, VuImageFit, VuImageLoadDetail, VuImageLoading } from "@velkin/ui/image";

export interface Props {
  src?: string;
  alt?: string | undefined;
  srcset?: string;
  sizes?: string;
  autoSizes?: boolean;
  fit?: VuImageFit;
  loading?: VuImageLoading;
  decoding?: VuImageDecoding;
}
defineOptions({ name: "Image" });

const vueProps = withDefaults(defineProps<Props>(), { autoSizes: undefined });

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
  (e: "vu-load", payload: CustomEvent<VuImageLoadDetail>): void;
  (e: "vu-error", payload: CustomEvent<VuImageLoadDetail>): void;
}>();

const slots = useSlots() as Slots;

const render = () => {
  const eventProps = {
    onVuLoad: (event: CustomEvent<VuImageLoadDetail>) =>
      emit("vu-load", event as CustomEvent<VuImageLoadDetail>),
    onVuError: (event: CustomEvent<VuImageLoadDetail>) =>
      emit("vu-error", event as CustomEvent<VuImageLoadDetail>),
  };
  const props = eventProps as typeof eventProps & Props;

  for (const p in vueProps) {
    const v = vueProps[p as keyof Props];
    if (v !== undefined) passed.add(p);
    if (passed.has(p)) {
      (props[p as keyof Props] as unknown) = v ?? defaults[p as keyof Props];
    }
  }

  return h("vu-image", { ...attrs, ...props }, assignSlotNodes(slots));
};
</script>
<template><render v-defaults /></template>
