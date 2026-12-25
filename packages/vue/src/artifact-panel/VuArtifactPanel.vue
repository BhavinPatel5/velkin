<script lang="ts">
export type {
  VuArtifactDevice,
  VuArtifactVersion,
  VuArtifactVersionDetail,
  VuArtifactView,
  VuArtifactViewDetail,
} from "@velkin/ui/artifact-panel";
</script>
<script setup lang="ts">
import { h, useSlots, reactive, useAttrs } from "vue";
import { assignSlotNodes, Slots } from "@lit-labs/vue-utils/wrapper-utils.js";
import "@velkin/ui/artifact-panel";
import {
  VuArtifactDevice,
  VuArtifactVersion,
  VuArtifactVersionDetail,
  VuArtifactView,
  VuArtifactViewDetail,
} from "@velkin/ui/artifact-panel";

export interface Props {
  heading?: string;
  versions?: VuArtifactVersion[];
  value?: string;
  view?: VuArtifactView;
  closable?: boolean;
  annotatable?: boolean;
  devices?: boolean;
  device?: VuArtifactDevice;
}
defineOptions({ name: "ArtifactPanel" });

const vueProps = withDefaults(defineProps<Props>(), {
  closable: undefined,
  annotatable: undefined,
  devices: undefined,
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
  (e: "vu-version-change", payload: CustomEvent<VuArtifactVersionDetail>): void;
  (e: "vu-view-change", payload: CustomEvent<VuArtifactViewDetail>): void;
  (e: "vu-restore", payload: CustomEvent<VuArtifactVersionDetail>): void;
  (e: "vu-close", payload: CustomEvent<void>): void;
}>();

const slots = useSlots() as Slots;

const render = () => {
  const eventProps = {
    onVuVersionChange: (event: CustomEvent<VuArtifactVersionDetail>) =>
      emit("vu-version-change", event as CustomEvent<VuArtifactVersionDetail>),
    onVuViewChange: (event: CustomEvent<VuArtifactViewDetail>) =>
      emit("vu-view-change", event as CustomEvent<VuArtifactViewDetail>),
    onVuRestore: (event: CustomEvent<VuArtifactVersionDetail>) =>
      emit("vu-restore", event as CustomEvent<VuArtifactVersionDetail>),
    onVuClose: (event: CustomEvent<void>) => emit("vu-close", event as CustomEvent<void>),
  };
  const props = eventProps as typeof eventProps & Props;

  for (const p in vueProps) {
    const v = vueProps[p as keyof Props];
    if (v !== undefined) passed.add(p);
    if (passed.has(p)) {
      (props[p as keyof Props] as unknown) = v ?? defaults[p as keyof Props];
    }
  }

  return h("vu-artifact-panel", { ...attrs, ...props }, assignSlotNodes(slots));
};
</script>
<template><render v-defaults /></template>
