<script lang="ts">
export type {
  MaxWidthMode,
  PopoverAlign,
  PopoverPlacement,
  VuPopoverAnchor,
  VuPopoverAnchorScope,
  VuPopoverFlipSide,
  VuPopoverOpenChangeDetail,
  VuPopoverPreset,
} from "@velkin/ui/popover";
</script>
<script setup lang="ts">
import { h, useSlots, reactive, useAttrs } from "vue";
import { assignSlotNodes, Slots } from "@lit-labs/vue-utils/wrapper-utils.js";
import "@velkin/ui/popover";
import {
  MaxWidthMode,
  PopoverAlign,
  PopoverPlacement,
  VuPopoverAnchor,
  VuPopoverAnchorScope,
  VuPopoverFlipSide,
  VuPopoverOpenChangeDetail,
  VuPopoverPreset,
} from "@velkin/ui/popover";

export interface Props {
  open?: boolean;
  anchor?: VuPopoverAnchor;
  anchorScope?: VuPopoverAnchorScope;
  anchorEl?: HTMLElement | null | undefined;
  placement?: PopoverPlacement;
  align?: PopoverAlign;
  matchAnchorWidth?: boolean;
  maxWidthToViewport?: boolean;
  maxWidthMode?: MaxWidthMode;
  flip?: boolean;
  flipOrder?: VuPopoverFlipSide[];
  preset?: VuPopoverPreset;
  closeOnEscape?: boolean;
  closeOnOutside?: boolean;
  restoreFocusOnClose?: boolean;
  ignoreOutsideSelector?: string;
  ignoreOutsideAttr?: string;
  groupEventName?: string | undefined;
  groupId?: unknown;
}
defineOptions({ name: "Popover" });

const vueProps = withDefaults(defineProps<Props>(), {
  open: undefined,
  matchAnchorWidth: undefined,
  maxWidthToViewport: undefined,
  flip: undefined,
  closeOnEscape: undefined,
  closeOnOutside: undefined,
  restoreFocusOnClose: undefined,
});

const attrs = useAttrs();
const __velkinM0 = defineModel<Props["open"] | undefined>("open", {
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
  (e: "vu-open", payload: CustomEvent<void>): void;
  (e: "vu-close", payload: CustomEvent<void>): void;
  (e: "vu-open-change", payload: CustomEvent<VuPopoverOpenChangeDetail>): void;
}>();

const slots = useSlots() as Slots;

const render = () => {
  const eventProps = {
    onVuOpen: (event: CustomEvent<void>) => emit("vu-open", event as CustomEvent<void>),
    onVuClose: (event: CustomEvent<void>) => emit("vu-close", event as CustomEvent<void>),
    onVuOpenChange: (event: CustomEvent<VuPopoverOpenChangeDetail>) => {
      if (event.target === event.currentTarget) {
        const __d = (event as CustomEvent<Record<string, unknown>>).detail;
        __velkinM0.value =
          __d != null &&
          typeof __d === "object" &&
          Object.prototype.hasOwnProperty.call(__d, "open")
            ? ((__d as Record<string, unknown>)["open"] as Props["open"])
            : undefined;
      }
      emit("vu-open-change", event as CustomEvent<VuPopoverOpenChangeDetail>);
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
    (props as unknown as Record<string, unknown>)["open"] = __velkinM0.value;

  return h("vu-popover", { ...attrs, ...props }, assignSlotNodes(slots));
};
</script>
<template><render v-defaults /></template>
