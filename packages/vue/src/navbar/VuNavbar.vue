<script lang="ts">
export type {
  VuNavbarAlign,
  VuNavbarIndicator,
  VuNavbarItem,
  VuNavbarItemActivateDetail,
  VuNavbarMenuTrigger,
  VuNavbarNavigateDetail,
  VuNavbarPlacement,
  VuNavbarSize,
  VuNavbarVariant,
} from "@velkin/ui/navbar";
</script>
<script setup lang="ts">
import { h, useSlots, reactive, useAttrs } from "vue";
import { assignSlotNodes, Slots } from "@lit-labs/vue-utils/wrapper-utils.js";
import "@velkin/ui/navbar";
import {
  VuNavbarAlign,
  VuNavbarIndicator,
  VuNavbarItem,
  VuNavbarItemActivateDetail,
  VuNavbarMenuTrigger,
  VuNavbarNavigateDetail,
  VuNavbarPlacement,
  VuNavbarSize,
  VuNavbarVariant,
} from "@velkin/ui/navbar";

export interface Props {
  items?: VuNavbarItem[];
  variant?: VuNavbarVariant;
  size?: VuNavbarSize;
  indicator?: VuNavbarIndicator;
  contained?: boolean;
  activeRoute?: string | null;
  trackLocation?: boolean;
  breakpoint?: number;
  isMobile?: boolean;
  overflowThreshold?: number;
  pwaOverlay?: boolean;
  customEvent?: boolean;
  menuTrigger?: VuNavbarMenuTrigger;
  placement?: VuNavbarPlacement;
  align?: VuNavbarAlign;
  sticky?: boolean;
  condense?: boolean;
  drawerLabel?: string;
  menuLabel?: string;
  closeLabel?: string;
  menubarLabel?: string;
}
defineOptions({ name: "Navbar" });

const vueProps = withDefaults(defineProps<Props>(), {
  contained: undefined,
  trackLocation: undefined,
  isMobile: undefined,
  pwaOverlay: undefined,
  customEvent: undefined,
  sticky: undefined,
  condense: undefined,
});

const attrs = useAttrs();
const __velkinM0 = defineModel<Props["activeRoute"] | undefined>("activeRoute", {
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
  (e: "vu-navigate", payload: CustomEvent<VuNavbarNavigateDetail>): void;
  (e: "vu-activate", payload: CustomEvent<VuNavbarItemActivateDetail>): void;
}>();

const slots = useSlots() as Slots;

const render = () => {
  const eventProps = {
    onVuNavigate: (event: CustomEvent<VuNavbarNavigateDetail>) => {
      if (event.target === event.currentTarget) {
        const __d = (event as CustomEvent<Record<string, unknown>>).detail;
        __velkinM0.value =
          __d != null &&
          typeof __d === "object" &&
          Object.prototype.hasOwnProperty.call(__d, "route")
            ? ((__d as Record<string, unknown>)["route"] as Props["activeRoute"])
            : undefined;
      }
      emit("vu-navigate", event as CustomEvent<VuNavbarNavigateDetail>);
    },
    onVuActivate: (event: CustomEvent<VuNavbarItemActivateDetail>) =>
      emit("vu-activate", event as CustomEvent<VuNavbarItemActivateDetail>),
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
    (props as unknown as Record<string, unknown>)["activeRoute"] = __velkinM0.value;

  return h("vu-navbar", { ...attrs, ...props }, assignSlotNodes(slots));
};
</script>
<template><render v-defaults /></template>
