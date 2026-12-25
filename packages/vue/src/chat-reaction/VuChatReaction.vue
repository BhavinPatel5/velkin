<script lang="ts">
export type { VuChatReactionToggleDetail, VuChatSize } from "@velkin/ui/chat-reaction";
</script>
<script setup lang="ts">
import { h, useSlots, reactive, useAttrs } from "vue";
import { assignSlotNodes, Slots } from "@lit-labs/vue-utils/wrapper-utils.js";
import "@velkin/ui/chat-reaction";
import { VuChatReactionToggleDetail, VuChatSize } from "@velkin/ui/chat-reaction";

export interface Props {
  emoji?: string;
  count?: number | undefined;
  value?: string;
  label?: string;
  selected?: boolean;
  readonly?: boolean;
  disabled?: boolean;
  size?: VuChatSize;
}
defineOptions({ name: "ChatReaction" });

const vueProps = withDefaults(defineProps<Props>(), {
  selected: undefined,
  readonly: undefined,
  disabled: undefined,
});

const attrs = useAttrs();
const __velkinM0 = defineModel<Props["selected"] | undefined>("selected", {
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
  (e: "vu-change", payload: CustomEvent<VuChatReactionToggleDetail>): void;
}>();

const slots = useSlots() as Slots;

const render = () => {
  const eventProps = {
    onVuChange: (event: CustomEvent<VuChatReactionToggleDetail>) => {
      if (event.target === event.currentTarget) {
        const __d = (event as CustomEvent<Record<string, unknown>>).detail;
        __velkinM0.value =
          __d != null &&
          typeof __d === "object" &&
          Object.prototype.hasOwnProperty.call(__d, "selected")
            ? ((__d as Record<string, unknown>)["selected"] as Props["selected"])
            : undefined;
      }
      emit("vu-change", event as CustomEvent<VuChatReactionToggleDetail>);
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
    (props as unknown as Record<string, unknown>)["selected"] = __velkinM0.value;

  return h("vu-chat-reaction", { ...attrs, ...props }, assignSlotNodes(slots));
};
</script>
<template><render v-defaults /></template>
