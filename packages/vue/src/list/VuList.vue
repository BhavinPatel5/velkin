<script lang="ts">
export type { VuListChangeDetail, VuListSelectionMode, VuListSize } from "@velkin/ui/list";
</script>
<script setup lang="ts">
import { h, useSlots, reactive, useAttrs } from "vue";
import { assignSlotNodes, Slots } from "@lit-labs/vue-utils/wrapper-utils.js";
import "@velkin/ui/list";
import { VuListChangeDetail, VuListSelectionMode, VuListSize } from "@velkin/ui/list";

export interface Props {
  selection?: VuListSelectionMode;
  selectedValues?: string[] | undefined;
  defaultSelectedValues?: string[];
  size?: VuListSize;
  autofocus?: boolean;
  ariaLabel?: string;
}
defineOptions({ name: "List" });

const vueProps = withDefaults(defineProps<Props>(), { autofocus: undefined });

const attrs = useAttrs();
const __velkinM0 = defineModel<Props["selectedValues"] | undefined>("selectedValues", {
  required: false,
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
  (e: "vu-change", payload: CustomEvent<VuListChangeDetail>): void;
}>();

const slots = useSlots() as Slots;

const render = () => {
  const eventProps = {
    onVuChange: (event: CustomEvent<VuListChangeDetail>) => {
      if (event.target === event.currentTarget) {
        const __d = (event as CustomEvent<Record<string, unknown>>).detail;
        __velkinM0.value =
          __d != null &&
          typeof __d === "object" &&
          Object.prototype.hasOwnProperty.call(__d, "selectedValues")
            ? ((__d as Record<string, unknown>)["selectedValues"] as Props["selectedValues"])
            : undefined;
      }
      emit("vu-change", event as CustomEvent<VuListChangeDetail>);
    },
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
    (props as unknown as Record<string, unknown>)["selectedValues"] = __velkinM0.value;

  return h("vu-list", { ...attrs, ...props }, assignSlotNodes(slots));
};
</script>
<template><render v-defaults /></template>
