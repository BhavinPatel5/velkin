import type { nothing, TemplateResult } from "lit";

/** One record; the field named by `rowKey` identifies it. */
export type VuTableRow = Record<string, unknown>;

export type VuTableAlign = "start" | "center" | "end";
export type VuTableSelection = "none" | "single" | "multiple";
export type VuTableSize = "sm" | "md" | "lg";
/** Same surfaces as `vu-card`. */
export type VuTableVariant = "elevated" | "soft" | "ghost";
export type VuTableSortDirection = "asc" | "desc";
export type VuTableSort = { key: string; direction: VuTableSortDirection };

/** What a cell may show. */
export type VuTableCellContent = TemplateResult | Node | string | number | typeof nothing | null;

export type VuTableColumn<Row extends object = VuTableRow> = {
  /** Field of the row, and the id of the column in `sort`. */
  key: string;
  /** Header text. Default: `key`. */
  header?: string;
  /** Edge the header and cells line up with; use `end` for numbers. Default: `"start"`. */
  align?: VuTableAlign;
  /** Column width: pixels, or any CSS length or percentage. */
  width?: number | string;
  /** Lets people sort by this column. */
  sortable?: boolean;
  /** Marks the column that names the row, so screen readers read it with every other cell. */
  rowHeader?: boolean;
  /** Value to show and sort by when it is not simply `row[key]`. */
  value?(row: Row): unknown;
  /** Turns the value into text. */
  format?(value: unknown, row: Row): string;
  /**
   * Draws the cell: a Lit template (`html` from `lit`, with lower-case attributes such as `icononly`)
   * or a DOM node, not a React or Vue element. The CSS of the page does not reach into the table, so
   * style the cell with `style` and tokens. A control in it does not trigger `vu-row-click`.
   */
  render?(value: unknown, row: Row): VuTableCellContent;
};

export type VuTableSortDetail = { sort: VuTableSort | null };
export type VuTableSelectionChangeDetail = { selected: string[] };
export type VuTableRowClickDetail = { key: string; row: VuTableRow };
