import * as React from "react";
import { createComponent, EventName } from "@lit/react";
import {
  VuTable as VuTableElement,
  VuTableRowClickDetail,
  VuTableSelectionChangeDetail,
  VuTableSortDetail,
} from "@velkin/ui/table";

export const VuTable = createComponent({
  displayName: "Table",
  react: React,
  tagName: "vu-table",
  elementClass: VuTableElement,
  events: {
    onVuSort: "vu-sort" as EventName<CustomEvent<VuTableSortDetail>>,
    onVuSelectionChange: "vu-selection-change" as EventName<
      CustomEvent<VuTableSelectionChangeDetail>
    >,
    onVuRowClick: "vu-row-click" as EventName<CustomEvent<VuTableRowClickDetail>>,
  },
});
export type * from "@velkin/ui/table";
