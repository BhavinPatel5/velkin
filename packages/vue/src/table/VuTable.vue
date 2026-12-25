<script lang="ts">
export type {
  VuTableColumn,
  VuTableRow,
  VuTableRowClickDetail,
  VuTableSelection,
  VuTableSelectionChangeDetail,
  VuTableSize,
  VuTableSort,
  VuTableSortDetail,
  VuTableVariant,
} from "@velkin/ui/table";
</script>
<script setup lang="ts">
import { h, useSlots, reactive, useAttrs } from "vue";
import { assignSlotNodes, Slots } from "@lit-labs/vue-utils/wrapper-utils.js";
import "@velkin/ui/table";
import {
  VuTableColumn,
  VuTableRow,
  VuTableRowClickDetail,
  VuTableSelection,
  VuTableSelectionChangeDetail,
  VuTableSize,
  VuTableSort,
  VuTableSortDetail,
  VuTableVariant,
} from "@velkin/ui/table";

export interface Props {
  columns?: VuTableColumn[];
  rows?: VuTableRow[];
  rowKey?: string;
  caption?: string;
  label?: string;
  sort?: VuTableSort | null;
  manualSort?: boolean;
  selection?: VuTableSelection;
  selected?: string[];
  interactive?: boolean;
  loading?: boolean;
  stickyHeader?: boolean;
  stacked?: boolean;
  striped?: boolean;
  hover?: boolean;
  gridlines?: boolean;
  flush?: boolean;
  variant?: VuTableVariant;
  size?: VuTableSize;
}
defineOptions({ name: "Table" });

const vueProps = withDefaults(defineProps<Props>(), {
  manualSort: undefined,
  interactive: undefined,
  loading: undefined,
  stickyHeader: undefined,
  stacked: undefined,
  striped: undefined,
  hover: undefined,
  gridlines: undefined,
  flush: undefined,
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
  (e: "vu-sort", payload: CustomEvent<VuTableSortDetail>): void;
  (e: "vu-selection-change", payload: CustomEvent<VuTableSelectionChangeDetail>): void;
  (e: "vu-row-click", payload: CustomEvent<VuTableRowClickDetail>): void;
}>();

const slots = useSlots() as Slots;

const render = () => {
  const eventProps = {
    onVuSort: (event: CustomEvent<VuTableSortDetail>) =>
      emit("vu-sort", event as CustomEvent<VuTableSortDetail>),
    onVuSelectionChange: (event: CustomEvent<VuTableSelectionChangeDetail>) =>
      emit("vu-selection-change", event as CustomEvent<VuTableSelectionChangeDetail>),
    onVuRowClick: (event: CustomEvent<VuTableRowClickDetail>) =>
      emit("vu-row-click", event as CustomEvent<VuTableRowClickDetail>),
  };
  const props = eventProps as typeof eventProps & Props;

  for (const p in vueProps) {
    const v = vueProps[p as keyof Props];
    if (v !== undefined) passed.add(p);
    if (passed.has(p)) {
      (props[p as keyof Props] as unknown) = v ?? defaults[p as keyof Props];
    }
  }

  return h("vu-table", { ...attrs, ...props }, assignSlotNodes(slots));
};
</script>
<template><render v-defaults /></template>
