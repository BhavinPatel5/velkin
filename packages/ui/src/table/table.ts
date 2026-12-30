import { html, LitElement, nothing, type PropertyValues, type TemplateResult } from "lit";
import { localized } from "@lit/localize";
import { customElement, property, query, state } from "lit/decorators.js";
import { classMap } from "lit/directives/class-map.js";
import { live } from "lit/directives/live.js";
import { repeat } from "lit/directives/repeat.js";
import { styleMap } from "lit/directives/style-map.js";
import { when } from "lit/directives/when.js";
import { withComponentPresets } from "../internals/controllers/preset-controller.js";
import { SlotPresenceController } from "../internals/controllers/slot-presence.js";
import { ICONS } from "../internals/icon.js";
import { defaultTruePresenceConverter } from "../internals/utils/boolean-attribute.js";
import { canUseResizeObserver } from "../internals/utils/env.js";
import { flipLayout } from "../internals/utils/flip-layout.js";
import { originatesInInteractiveControl } from "../internals/utils/interactive-event.js";
import { msg, str } from "../internals/utils/localize.js";
import { VuCheckbox } from "../checkbox/checkbox.js";
import { VuEmptyState } from "../empty-state/empty-state.js";
import { VuIcon } from "../icon/icon.js";
import { VuSkeleton } from "../skeleton/skeleton.js";
import { tableStyles } from "./table.style.js";
import type {
  VuTableColumn,
  VuTableRow,
  VuTableRowClickDetail,
  VuTableSelection,
  VuTableSelectionChangeDetail,
  VuTableSize,
  VuTableSort,
  VuTableSortDetail,
  VuTableVariant,
} from "./table.types.js";

export type {
  VuTableAlign,
  VuTableCellContent,
  VuTableColumn,
  VuTableRow,
  VuTableRowClickDetail,
  VuTableSelection,
  VuTableSelectionChangeDetail,
  VuTableSize,
  VuTableSort,
  VuTableSortDetail,
  VuTableSortDirection,
  VuTableVariant,
} from "./table.types.js";

type Item = { key: string; row: VuTableRow };

/** Longer tables take their new order at once. */
const MAX_GLIDING_ROWS = 50;

/** Placeholder rows while the first rows load, as widths of their bars. */
const SKELETON_WIDTHS = ["70%", "45%", "60%", "52%", "38%"];

/** Written out because the stacked layout changes display, which drops native roles in some browsers. */
const ROWGROUP = "rowgroup";

/** Also true for `NaN` and invalid dates, which have no place in an order. */
const isBlank = (value: unknown): boolean =>
  value == null ||
  value === "" ||
  Number.isNaN(value) ||
  (value instanceof Date && Number.isNaN(value.getTime()));

/** Orders numbers and dates by size, everything else as text with natural numbers. */
function compareValues(a: unknown, b: unknown): number {
  const x = a instanceof Date ? a.getTime() : a;
  const y = b instanceof Date ? b.getTime() : b;
  if (typeof x === "number" && typeof y === "number") return x - y;
  return String(x).localeCompare(String(y), undefined, { numeric: true, sensitivity: "base" });
}

const cellValue = (column: VuTableColumn, row: VuTableRow): unknown =>
  column.value ? column.value(row) : row[column.key];

const cellText = (column: VuTableColumn, row: VuTableRow): string => {
  const value = cellValue(column, row);
  return column.format ? column.format(value, row) : value == null ? "" : String(value);
};

/**
 * @element vu-table
 *
 * @summary A table component with sorting, row selection, loading and empty states.
 *
 * @status stable
 * @since 0.1.0
 *
 * @documentation https://velkinui.com/docs/components/table
 * @dependency vu-checkbox
 * @dependency vu-empty-state
 * @dependency vu-icon
 * @dependency vu-skeleton
 *
 * @slot caption - Rich caption; takes precedence over string `caption`.
 * @slot empty - Shown when there are no rows; defaults to a `vu-empty-state`.
 * @slot footer - Below the rows, e.g. a `vu-pagination` or totals.
 *
 * @property {VuTableColumn[]} columns - Columns: `key`, `header`, `align`, `width`, `sortable`, `rowHeader`, `value`, `format`, `render`. Default: `[]`.
 * @property {VuTableRow[]} rows - Records to show, one per row. Default: `[]`.
 * @property {string} rowKey - Field that identifies a row; the position is used when it is missing. Default: `"id"`.
 * @property {string} caption - Visible title, which also names the table.
 * @property {string} label - Accessible name for a table without a visible caption.
 * @property {VuTableSort | null} sort - Sorted column and direction (JS only). Default: `null`.
 * @property {boolean} manualSort - The app puts `rows` in order, e.g. on a server; `sort` then only sets the header arrow. Also set it when `rows` is one page of a longer list, which else is sorted within that page only. Default: `false`.
 * @property {VuTableSelection} selection - Adds a checkbox per row; `multiple` also adds one in the header. Default: `"none"`.
 * @property {string[]} selected - Keys of the selected rows (JS only). Default: `[]`.
 * @property {boolean} interactive - Rows can be clicked, or focused and opened with Enter. Default: `false`.
 * @property {boolean} loading - Placeholder rows, or a moving bar over rows that are already there. Default: `false`.
 * @property {boolean} stickyHeader - Keeps the header in view while the rows scroll; needs `--table-max-height`. Default: `false`.
 * @property {boolean} stacked - Shows each row as a list of labelled values when the table is under 30rem wide. Default: `false`.
 * @property {boolean} striped - Tints every second row. Default: `false`.
 * @property {boolean} hover - Highlights the row under the pointer; always on with `interactive`. Default: `true`.
 * @property {boolean} gridlines - Adds lines between columns. Default: `false`.
 * @property {boolean} flush - Removes the lines between rows. Default: `false`.
 * @property {VuTableVariant} variant - Surface, as on `vu-card`. Default: `"elevated"`.
 * @property {VuTableSize} size - Row height, padding and text size. Default: `"md"`.
 *
 * @fires {CustomEvent<VuTableSortDetail>} vu-sort - A header was used to sort. Cancel it to leave `sort` as it is.
 * @fires {CustomEvent<VuTableSelectionChangeDetail>} vu-selection-change - A checkbox was used. Cancel it to leave `selected` as it is.
 * @fires {CustomEvent<VuTableRowClickDetail>} vu-row-click - An `interactive` row was clicked or opened with Enter.
 *
 * @csspart base - The surface.
 * @csspart scroller - Scrolling area around the table.
 * @csspart table - The native table.
 * @csspart caption - Caption.
 * @csspart header-cell - One header cell.
 * @csspart sort-button - Button in a sortable header.
 * @csspart row - One body row.
 * @csspart cell - One body cell.
 * @csspart empty - Cell that holds the empty state.
 * @csspart footer - Footer.
 *
 * @cssproperty --table-max-height - Height after which the rows scroll. Default: `none`.
 * @cssproperty --table-cell-pad-inline - Space at the start and end of a cell.
 * @cssproperty --table-cell-pad-block - Space above and below the content of a cell.
 * @cssproperty --table-header-bg - Header background.
 * @cssproperty --table-stripe-bg - Tint of every second row with `striped`.
 */
@customElement("vu-table")
@localized()
@withComponentPresets
export class VuTable extends LitElement {
  static override styles = tableStyles;

  static dependencies: Record<string, CustomElementConstructor> = {
    "vu-checkbox": VuCheckbox,
    "vu-empty-state": VuEmptyState,
    "vu-icon": VuIcon,
    "vu-skeleton": VuSkeleton,
  };

  /** Columns to show. */
  @property({ attribute: false }) columns: VuTableColumn[] = [];
  /** Records to show, one per row. */
  @property({ attribute: false }) rows: VuTableRow[] = [];
  /** Field that identifies a row. */
  @property({ type: String }) rowKey = "id";
  /** Visible title, which also names the table. */
  @property({ type: String }) caption = "";
  /** Accessible name for a table without a visible caption. */
  @property({ type: String }) label = "";
  /** Sorted column and direction. */
  @property({ attribute: false }) sort: VuTableSort | null = null;
  /** The app puts `rows` in order; `sort` then only sets the header arrow. */
  @property({ type: Boolean, reflect: true }) manualSort = false;
  /** Adds a checkbox per row. */
  @property({ type: String, reflect: true }) selection: VuTableSelection = "none";
  /** Keys of the selected rows. */
  @property({ attribute: false }) selected: string[] = [];
  /** Rows can be clicked, or focused and opened with Enter. */
  @property({ type: Boolean, reflect: true }) interactive = false;
  /** Placeholder rows, or a moving bar over rows that are already there. */
  @property({ type: Boolean, reflect: true }) loading = false;
  /** Keeps the header in view while the rows scroll. */
  @property({ type: Boolean, reflect: true }) stickyHeader = false;
  /** Shows each row as a list of labelled values when the table is narrow. */
  @property({ type: Boolean, reflect: true }) stacked = false;
  /** Tints every second row. */
  @property({ type: Boolean, reflect: true }) striped = false;
  /** Highlights the row under the pointer. */
  @property({ type: Boolean, reflect: true, converter: defaultTruePresenceConverter })
  hover = true;
  /** Adds lines between columns. */
  @property({ type: Boolean, reflect: true }) gridlines = false;
  /** Removes the lines between rows. */
  @property({ type: Boolean, reflect: true }) flush = false;
  /** Surface, as on `vu-card`. */
  @property({ type: String, reflect: true }) variant: VuTableVariant = "elevated";
  /** Row height, padding and text size. */
  @property({ type: String, reflect: true }) size: VuTableSize = "md";

  /** There is something to scroll to, so the area takes keyboard focus. */
  @state() private _overflows = false;

  @query('[part="scroller"]') private _scroller!: HTMLElement | null;
  @query("table") private _table!: HTMLElement | null;

  /* Marks filled slots on the host so empty regions hide in every engine. */
  private readonly _slotPresence = new SlotPresenceController(this);
  private _observer: ResizeObserver | null = null;
  /** Rows in the order they are shown. */
  private _items: Item[] = [];
  /** A header was pressed with a pointer, and its new order has not been drawn yet. */
  private _sortPressed = false;
  private _reordered = false;
  private _glides = 0;

  override connectedCallback(): void {
    super.connectedCallback();
    if (this.hasUpdated) this._observe();
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this._observer?.disconnect();
    this._observer = null;
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
    if (["rows", "columns", "rowKey", "sort", "manualSort"].some((k) => changed.has(k as "rows"))) {
      const before = this._items;
      this._items = this._sortedItems();
      this._reordered = this._sortPressed && this._sameRowsMoved(before);
      /* With manualSort the app may send the rows later. */
      if (!this.manualSort || changed.has("rows")) this._sortPressed = false;
    }
  }

  private _sameRowsMoved(before: Item[]): boolean {
    const now = this._items;
    if (now.length !== before.length || now.length > MAX_GLIDING_ROWS) return false;
    const keys = new Set(before.map((item) => item.key));
    return now.every((item) => keys.has(item.key)) && now.some((x, i) => x.key !== before[i]!.key);
  }

  protected override update(changed: PropertyValues<this>): void {
    if (!this._reordered) return super.update(changed);
    this._reordered = false;
    const rows = [...this.renderRoot.querySelectorAll<HTMLElement>("tbody > .row")];
    flipLayout(rows, () => super.update(changed), { scope: this, easing: "interactive" });
    this._coverWhileGliding(rows);
  }

  /** Rows that pass each other are opaque for that moment, so their texts never mix. */
  private _coverWhileGliding(rows: HTMLElement[]): void {
    const body = this.renderRoot.querySelector("tbody")!;
    const glide = ++this._glides;
    body.setAttribute("data-gliding", "");
    const running = rows.flatMap((row) => row.getAnimations?.() ?? []);
    void Promise.allSettled(running.map((animation) => animation.finished)).then(() => {
      if (glide === this._glides) body.removeAttribute("data-gliding");
    });
  }

  protected override firstUpdated(): void {
    this._observe();
  }

  private _sortedItems(): Item[] {
    const items = (this.rows ?? []).map((row, i) => ({ key: String(row[this.rowKey] ?? i), row }));
    const sort = this.sort;
    const column = sort && this.columns.find((c) => c.key === sort.key);
    if (!column || this.manualSort) return items;
    const sign = sort.direction === "desc" ? -1 : 1;
    const values = new Map(items.map((item) => [item, cellValue(column, item.row)]));
    return items.sort((a, b) => {
      const x = values.get(a);
      const y = values.get(b);
      /* Missing values stay last in both directions. */
      if (isBlank(x) || isBlank(y)) return Number(isBlank(x)) - Number(isBlank(y));
      return sign * compareValues(x, y);
    });
  }

  private _observe(): void {
    if (this._observer || !this.isConnected || !canUseResizeObserver()) return;
    this._observer = new ResizeObserver(() => {
      const el = this._scroller!;
      /* Rounded sizes can differ by a pixel without anything being hidden. */
      this._overflows =
        el.scrollWidth - el.clientWidth > 1 || el.scrollHeight - el.clientHeight > 1;
    });
    this._observer.observe(this._scroller!);
    this._observer.observe(this._table!);
  }

  private _toggleSort(event: MouseEvent, key: string): void {
    /* A key press on the button counts no clicks: the keyboard sorts at once. */
    this._sortPressed = event.detail > 0;
    const current = this.sort?.key === key ? this.sort.direction : null;
    const sort: VuTableSort | null =
      current === "desc" ? null : { key, direction: current === "asc" ? "desc" : "asc" };
    const change = new CustomEvent<VuTableSortDetail>("vu-sort", {
      detail: { sort },
      bubbles: true,
      composed: true,
      cancelable: true,
    });
    if (this.dispatchEvent(change)) this.sort = sort;
  }

  private _select(event: Event, selected: string[]): void {
    /* The checkbox is private: its own change must not look like one of the table. */
    event.stopPropagation();
    const change = new CustomEvent<VuTableSelectionChangeDetail>("vu-selection-change", {
      detail: { selected },
      bubbles: true,
      composed: true,
      cancelable: true,
    });
    if (this.dispatchEvent(change)) this.selected = selected;
    /* A cancelled change puts the checkbox back. */ else this.requestUpdate();
  }

  private _toggleRow(event: Event, key: string): void {
    const rest = this.selected.filter((k) => k !== key);
    const added = rest.length === this.selected.length;
    this._select(
      event,
      this.selection === "single" ? (added ? [key] : []) : added ? [...rest, key] : rest,
    );
  }

  private _toggleAll(event: Event, all: boolean): void {
    const shown = new Set(this._items.map((item) => item.key));
    /* Rows of other pages keep their selection. */
    const others = this.selected.filter((key) => !shown.has(key));
    this._select(event, all ? others : [...others, ...shown]);
  }

  private _openRow(event: Event, item: Item): void {
    this.dispatchEvent(
      new CustomEvent<VuTableRowClickDetail>("vu-row-click", {
        detail: { key: item.key, row: item.row },
        bubbles: true,
        composed: true,
      }),
    );
    event.preventDefault();
  }

  private _onRowClick(event: MouseEvent, item: Item): void {
    if (!this.interactive) return;
    if (!originatesInInteractiveControl(event, event.currentTarget as Element)) {
      this._openRow(event, item);
    }
  }

  private _onRowKeyDown(event: KeyboardEvent, item: Item): void {
    if (!this.interactive || event.key !== "Enter" || event.target !== event.currentTarget) return;
    this._openRow(event, item);
  }

  private _renderHeaderCell(column: VuTableColumn): TemplateResult {
    const direction = this.sort?.key === column.key ? this.sort.direction : null;
    const width = typeof column.width === "number" ? `${column.width}px` : column.width;
    const header = column.header ?? column.key;
    return html`<th
      part="header-cell"
      role="columnheader"
      scope="col"
      class=${classMap({ [column.align ?? "start"]: true, plain: !column.sortable })}
      style=${styleMap({ "--_width": width?.endsWith("%") ? undefined : width, "inline-size": width })}
      aria-sort=${direction ? (direction === "asc" ? "ascending" : "descending") : nothing}
    >
      ${
        column.sortable
          ? html`<button
              part="sort-button"
              type="button"
              @click=${(event: MouseEvent) => this._toggleSort(event, column.key)}
            >
              ${header}<vu-icon
                class="sort-icon"
                icon=${ICONS.arrowDown}
                aria-hidden="true"
              ></vu-icon>
            </button>`
          : header
      }
    </th>`;
  }

  private _renderHeader(): TemplateResult {
    const shown = this._items.length;
    const chosen = this._items.filter((item) => this.selected.includes(item.key)).length;
    const all = shown > 0 && chosen === shown;
    const controls = this.selection === "multiple" || this.columns.some((c) => c.sortable);
    return html`<thead role=${ROWGROUP} class=${classMap({ "plain-only": !controls })}>
      <tr role="row">
        ${when(
          this.selection !== "none",
          () =>
            html`<th
              part="header-cell"
              role="columnheader"
              scope="col"
              class=${classMap({ "select-cell": true, plain: this.selection === "single" })}
            >
              ${
                this.selection === "multiple"
                  ? html`<vu-checkbox
                      size="sm"
                      .checked=${live(all)}
                      .indeterminate=${live(chosen > 0 && !all)}
                      .disabled=${!shown}
                      .ariaLabel=${msg("Select all rows", {
                        desc: "Accessible name for the header select-all checkbox.",
                      })}
                      @vu-change=${(event: Event) => this._toggleAll(event, all)}
                    ></vu-checkbox>`
                  : html`<span class="visually-hidden"
                      >${msg("Selected", { desc: "Header of the column with row checkboxes." })}</span
                    >`
              }
            </th>`,
        )}
        ${this.columns.map((column) => this._renderHeaderCell(column))}
      </tr>
    </thead>`;
  }

  private _renderCell(column: VuTableColumn, row: VuTableRow): TemplateResult {
    const label = html`<span class="cell-label" aria-hidden="true"
      >${column.header ?? column.key}</span
    >`;
    const content = column.render
      ? column.render(cellValue(column, row), row)
      : cellText(column, row);
    // Names, dates and numbers stay on one line; the table scrolls instead. Longer text wraps.
    const isShort = typeof content === "string" && content.length <= 24;
    const classes = classMap({ [column.align ?? "start"]: true, short: isShort });
    return column.rowHeader
      ? html`<th part="cell" role="rowheader" scope="row" class=${classes}>
          ${label}<span class="cell-value">${content}</span>
        </th>`
      : html`<td part="cell" role="cell" class=${classes}>
          ${label}<span class="cell-value">${content}</span>
        </td>`;
  }

  private _renderRow(item: Item): TemplateResult {
    const checked = this.selection !== "none" && this.selected.includes(item.key);
    const namedBy = this.columns.find((c) => c.rowHeader) ?? this.columns[0];
    return html`<tr
      part="row"
      role="row"
      class=${classMap({ row: true, selected: checked })}
      tabindex=${this.interactive ? 0 : nothing}
      @click=${(event: MouseEvent) => this._onRowClick(event, item)}
      @keydown=${(event: KeyboardEvent) => this._onRowKeyDown(event, item)}
    >
      ${when(
        this.selection !== "none",
        () =>
          html`<td part="cell" role="cell" class="select-cell">
            <vu-checkbox
              size="sm"
              .checked=${live(checked)}
              .ariaLabel=${msg(
                str`Select row ${(namedBy && cellText(namedBy, item.row)) || item.key}`,
                {
                  desc: "Accessible name for a row selection checkbox; the value is the row's first visible cell text (or its position).",
                },
              )}
              @vu-change=${(event: Event) => this._toggleRow(event, item.key)}
            ></vu-checkbox>
          </td>`,
      )}
      ${this.columns.map((column) => this._renderCell(column, item.row))}
    </tr>`;
  }

  private _renderBody(): unknown {
    const span = this.columns.length + (this.selection === "none" ? 0 : 1);
    if (this._items.length) {
      return repeat(
        this._items,
        (item) => item.key,
        (item) => this._renderRow(item),
      );
    }
    if (this.loading) {
      return SKELETON_WIDTHS.map(
        (width) =>
          html`<tr class="row" aria-hidden="true">
            ${when(this.selection !== "none", () => html`<td class="select-cell"></td>`)}
            ${this.columns.map(
              (column) =>
                html`<td class=${column.align ?? "start"}>
                  <vu-skeleton .width=${width} height="0.75em"></vu-skeleton>
                </td>`,
            )}
          </tr>`,
      );
    }
    return html`<tr role="row">
      <td part="empty" role="cell" colspan=${Math.max(1, span)}>
        <slot name="empty"
          ><vu-empty-state
            size="sm"
            .headingLevel=${0}
            .icon=${ICONS.emptyList}
            .heading=${msg("No rows", { desc: "Empty-state message when the table has no view rows." })}
          ></vu-empty-state
        ></slot>
      </td>
    </tr>`;
  }

  override render() {
    const caption = this.caption.trim();
    const label = this.label.trim();
    const busy = this.loading ? "true" : nothing;
    return html`
      <div part="base">
        <div
          part="scroller"
          role=${this._overflows ? "region" : nothing}
          aria-label=${
            this._overflows
              ? label ||
                caption ||
                msg("Scrollable table", {
                  desc: "Name of the scrolling area around a table that has no name of its own.",
                })
              : nothing
          }
          tabindex=${this._overflows ? 0 : nothing}
        >
          <table part="table" role="table" aria-label=${label || nothing} aria-busy=${busy}>
            <caption part="caption" class=${classMap({ "has-text": !!caption })}>
              <slot name="caption">${this.caption}</slot>
            </caption>
            ${when(this.columns.length, () => this._renderHeader())}
            <tbody role=${ROWGROUP}>
              ${this._renderBody()}
            </tbody>
          </table>
        </div>
        ${when(
          this.loading && this._items.length,
          () => html`<div class="busy" aria-hidden="true"><span></span></div>`,
        )}
        <span class="visually-hidden" role="status"
          >${this.loading ? msg("Loading data", { desc: "Viewport loading overlay message." }) : ""}</span
        >
        <div part="footer"><slot name="footer"></slot></div>
        <span class="ring" aria-hidden="true"></span>
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "vu-table": VuTable;
  }
}
