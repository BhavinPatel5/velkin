import { css } from "lit";
import { directionHost } from "../internals/styles/direction.css.js";
import { indeterminateBar, loaderTokens } from "../internals/styles/loader.css.js";
import { rowStates, rowStateTokens } from "../internals/styles/row-states.css.js";
import { collapseWhenSlotMissing } from "../internals/styles/slot-collapse.css.js";

export const tableStyles = css`
  ${directionHost}
  ${rowStateTokens}
  ${loaderTokens}

  :host {
    display: block;
    box-sizing: border-box;
    min-inline-size: 0;
    font-family: var(--vu-font-sans);
    font-size: var(--table-font-size);
    color: var(--vu-color-foreground);
    --table-font-size: var(--vu-font-size-sm);
    --table-cell-pad-inline: var(--vu-space-4);
    --table-cell-pad-block: var(--vu-space-3);
    --table-head-font-size: var(--vu-font-size-xs);
    --table-body-radius: var(--vu-radius-xl);
    --table-frame: var(--vu-space-1);
    --table-max-height: none;
    --table-bg: var(--vu-color-surface);
    /* Row lines sit on the white / raised body, so they mix from it and stay visible in dark. */
    --table-line: var(--vu-border-width) solid
      color-mix(
        in oklab,
        color-mix(in oklab, var(--vu-color-surface) 81%, var(--vu-color-foreground)) 50%,
        transparent
      );
    --table-header-bg: var(--vu-color-surface-secondary);
    --table-stripe-bg: color-mix(in oklab, var(--vu-color-foreground) 3%, transparent);
    /* Selection tints the row; its text keeps the normal colour. */
    --row-selected-fg: currentColor;
    --row-selected-bg: color-mix(in oklab, var(--table-bg) 10%, var(--vu-color-default));
    --row-selected-hover-bg: color-mix(
      in oklab,
      var(--vu-color-foreground) 4%,
      var(--vu-color-default)
    );
  }

  :host([hidden]) {
    display: none !important;
  }

  :host([size="sm"]) {
    --table-cell-pad-inline: var(--vu-space-3);
    --table-cell-pad-block: var(--vu-space-1-5);
  }

  :host([size="lg"]) {
    --table-font-size: var(--vu-font-size-md);
    --table-head-font-size: var(--vu-font-size-sm);
    --table-cell-pad-inline: var(--vu-space-5);
    --table-cell-pad-block: var(--vu-space-4);
  }

  :host([variant="soft"]) {
    --table-bg: var(--vu-color-surface-secondary);
  }

  :host([variant="ghost"]) {
    --table-bg: var(--vu-color-background);
  }

  [part="base"] {
    position: relative;
    container: vu-table / inline-size;
    display: flex;
    flex-direction: column;
    box-sizing: border-box;
    overflow: hidden;
    border: var(--vu-border-width) solid transparent;
    border-radius: var(--vu-radius-surface);
  }
  :host([variant="elevated"]) [part="base"] {
    /* A grey frame holds the column names; the rows sit on a white sheet inside it. */
    border: 0;
    padding: 0 var(--table-frame) var(--table-frame);
    border-radius: calc(var(--table-body-radius) + var(--table-frame));
    background: var(--table-header-bg);
  }
  :host([variant="soft"]) [part="base"] {
    background: var(--table-bg);
  }
  :host([variant="ghost"]) [part="base"] {
    border: 0;
    border-radius: 0;
  }

  [part="scroller"] {
    /* Keeps the sticky header under what is drawn over the table. */
    isolation: isolate;
    overflow: auto;
    min-block-size: 0;
    max-block-size: var(--table-max-height);
    border-radius: inherit;
  }
  :host([stickyheader]) [part="scroller"] {
    scroll-padding-block-start: calc(var(--row-height) + var(--vu-space-1));
  }
  [part="scroller"]:focus-visible {
    outline: none;
  }
  /* Drawn over the cells: a ring on the scroller itself would sit under a sticky header. */
  .ring {
    position: absolute;
    inset: 0;
    border-radius: inherit;
    pointer-events: none;
  }
  [part="scroller"]:focus-visible ~ .ring {
    box-shadow: var(--vu-focus-ring-inset);
  }

  table {
    inline-size: 100%;
    border-collapse: separate;
    border-spacing: 0;
    font-variant-numeric: tabular-nums;
  }

  [part="caption"] {
    box-sizing: border-box;
    padding: var(--vu-space-2-5) var(--table-cell-pad-inline);
    text-align: start;
    font-weight: var(--vu-font-weight-semibold);
    line-height: var(--vu-line-height-snug);
  }
  :host:not(:has([slot="caption"])) [part="caption"]:not(.has-text) {
    display: none;
  }
  :host([data-vu-slots]:not([data-vu-slots~="caption"])) [part="caption"]:not(.has-text) {
    display: none;
  }

  th,
  td {
    box-sizing: border-box;
    block-size: var(--row-height);
    min-inline-size: var(--_width, 0);
    padding: var(--table-cell-pad-block) var(--table-cell-pad-inline);
    text-align: start;
    vertical-align: middle;
    line-height: var(--vu-line-height-snug);
  }
  .center {
    text-align: center;
  }
  .end {
    text-align: end;
  }
  .short {
    white-space: nowrap;
  }

  [part~="header-cell"] {
    position: relative;
    background: var(--table-header-bg);
    border-block-end: var(--table-line);
    color: var(--vu-color-muted);
    font-size: var(--table-head-font-size);
    font-weight: var(--vu-font-weight-medium);
    white-space: nowrap;
  }
  /* A short rule between column names. */
  :host(:not([gridlines])) [part~="header-cell"]:not(.select-cell, :last-child)::after {
    content: "";
    position: absolute;
    inset-block-start: calc(50% - var(--vu-space-2));
    inset-inline-end: 0;
    inline-size: var(--vu-border-width);
    block-size: var(--vu-space-4);
    background: var(--vu-color-separator);
    pointer-events: none;
  }
  :host([variant="ghost"]:not([stickyheader])) [part~="header-cell"] {
    background: none;
  }
  :host([stickyheader]) [part~="header-cell"] {
    position: sticky;
    inset-block-start: 0;
    z-index: 1;
  }

  :host([variant="elevated"]) [part~="header-cell"] {
    border-block-end: 0;
  }
  :host([variant="elevated"]) tbody > tr > * {
    background-color: var(--table-bg);
  }
  :host([variant="elevated"]) tbody > tr:first-child > :first-child {
    border-start-start-radius: var(--table-body-radius);
  }
  :host([variant="elevated"]) tbody > tr:first-child > :last-child {
    border-start-end-radius: var(--table-body-radius);
  }
  :host([variant="elevated"]) tbody > tr:last-child > :first-child {
    border-end-start-radius: var(--table-body-radius);
  }
  :host([variant="elevated"]) tbody > tr:last-child > :last-child {
    border-end-end-radius: var(--table-body-radius);
  }

  tbody th {
    font-weight: var(--vu-font-weight-normal);
  }
  tbody > tr:not(:last-child) > * {
    border-block-end: var(--table-line);
  }
  :host([flush]) tbody > tr > * {
    border-block-end: 0;
  }
  :host([gridlines]) tr > :not(:last-child) {
    border-inline-end: var(--table-line);
  }

  tbody > .row {
    --row-hover-bg: color-mix(in oklab, var(--table-bg) 40%, var(--vu-color-default));
  }
  ${rowStates({ row: "tbody > .row", selected: "tbody > .row.selected", indicator: false })}

  :host([striped]) tbody > .row:nth-child(even):not(.selected) {
    --row-bg: var(--table-stripe-bg);
  }
  tbody[data-gliding] > .row {
    background-image:
      linear-gradient(var(--row-bg), var(--row-bg)),
      linear-gradient(var(--table-bg), var(--table-bg));
  }
  :host([interactive]) tbody > .row {
    cursor: pointer;
  }
  :host(:not([hover], [interactive])) tbody > .row {
    --row-hover-bg: var(--row-bg);
  }

  /* The cells of the raised body paint their own fill (it carries the corners), so the row's
     stripe, hover and selected fills are drawn on them instead of behind them. */
  :host([variant="elevated"]) tbody > .row {
    --cell-tint: var(--row-bg);
    background-color: transparent;
  }
  :host([variant="elevated"]) tbody > .row:active {
    --cell-tint: var(--row-hover-bg);
  }
  @media (hover: hover) {
    :host([variant="elevated"]) tbody > .row:hover {
      --cell-tint: var(--row-hover-bg);
    }
  }
  :host([variant="elevated"]) tbody > .row > * {
    background-image: linear-gradient(var(--cell-tint) 0 0);
  }

  /* Sort button */
  [part~="sort-button"] {
    display: inline-flex;
    align-items: center;
    gap: var(--vu-space-1);
    min-block-size: var(--vu-space-6);
    margin: 0 calc(-1 * var(--vu-space-1));
    padding: 0 var(--vu-space-1);
    border: 0;
    border-radius: var(--vu-radius-sm);
    background: none;
    color: inherit;
    font: inherit;
    text-align: inherit;
    cursor: pointer;
    transition: color var(--vu-duration-fast) var(--vu-ease-out-cubic);
  }
  .end [part~="sort-button"] {
    flex-direction: row-reverse;
  }
  [part~="sort-button"]:focus-visible {
    outline: none;
    box-shadow: var(--vu-focus-ring);
  }
  [aria-sort="ascending"] [part~="sort-button"],
  [aria-sort="descending"] [part~="sort-button"] {
    color: var(--vu-color-foreground);
  }
  .sort-icon {
    flex: none;
    font-size: var(--vu-font-size-xs);
    opacity: 0;
    transition:
      opacity var(--vu-duration-fast) var(--vu-ease-out-cubic),
      rotate var(--vu-duration-normal) var(--vu-ease-out-cubic);
  }
  [aria-sort] .sort-icon,
  [part~="sort-button"]:focus-visible .sort-icon {
    opacity: 1;
  }
  [aria-sort="ascending"] .sort-icon {
    rotate: 180deg;
  }
  @media (hover: hover) {
    [part~="sort-button"]:hover {
      color: var(--vu-color-foreground);
    }
    [part~="sort-button"]:hover .sort-icon {
      opacity: 1;
    }
  }
  /* Touch has no hover, so the arrow hint is always there. */
  @media (hover: none) {
    .sort-icon {
      opacity: 0.6;
    }
  }

  .end > vu-skeleton {
    margin-inline-start: auto;
  }

  .select-cell {
    inline-size: 1px;
    padding-inline-end: 0;
  }
  .select-cell > vu-checkbox {
    display: inline-flex;
    vertical-align: middle;
    min-inline-size: var(--vu-space-6);
  }
  :host([gridlines]) .select-cell {
    padding-inline-end: var(--table-cell-pad-inline);
  }

  .cell-label {
    display: none;
  }

  [part="empty"] {
    padding: 0;
    text-align: center;
  }

  .busy {
    position: absolute;
    inset-block-start: 0;
    inset-inline: 0;
    block-size: 2px;
    overflow: hidden;
    color: var(--vu-color-accent);
  }
  ${indeterminateBar(".busy > span")}

  [part="footer"] {
    padding: var(--vu-space-2) var(--table-cell-pad-inline);
    border-block-start: var(--table-line);
  }
  /* The default grey is the frame's own colour: controls on the frame use a step more. */
  :host([variant="elevated"]) slot[name="footer"]::slotted(*) {
    --vu-color-default: color-mix(in oklab, var(--vu-color-foreground) 10%, var(--table-header-bg));
    --vu-color-default-strong: var(--vu-color-default);
    --vu-color-default-strong-hover: color-mix(
      in oklab,
      var(--vu-color-foreground) 14%,
      var(--table-header-bg)
    );
  }
  ${collapseWhenSlotMissing("footer", '[part="footer"]')}

  .visually-hidden {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }

  /* Narrow and stacked: every row becomes a list of "header, value" lines. */
  @container vu-table (inline-size < 30rem) {
    :host([stacked]) :is(table, thead, tbody, tr, td, th, caption) {
      display: block;
    }
    :host([stacked]) :is(th, td) {
      min-inline-size: 0;
      block-size: auto;
    }
    :host([stacked]) thead > tr {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: var(--vu-space-1) var(--vu-space-3);
      padding: var(--vu-space-2) var(--table-cell-pad-inline);
      background: var(--table-header-bg);
    }
    :host([stacked]:not([variant="elevated"])) thead:not(.plain-only) > tr {
      border-block-end: var(--table-line);
    }
    :host([stacked]) [part~="header-cell"] {
      position: static;
      padding: 0;
      border: 0;
      background: none;
      inline-size: auto;
    }
    :host([stacked]:not([gridlines])) [part~="header-cell"]:not(.select-cell, :last-child)::after {
      content: none;
    }
    /* No columns below them: the arrows show that these are buttons to sort by. */
    :host([stacked]) [part~="sort-button"] {
      flex-direction: row;
    }
    :host([stacked]) .sort-icon {
      opacity: 0.6;
    }
    :host([stacked]) [aria-sort] .sort-icon {
      opacity: 1;
    }
    /* Headers without a control are repeated beside each value. */
    :host([stacked]) .plain {
      position: absolute;
      inline-size: 1px;
      block-size: 1px;
      overflow: hidden;
      clip-path: inset(50%);
    }
    :host([stacked]) thead.plain-only > tr {
      padding: 0;
    }
    :host([stacked]) tbody > .row {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      padding-block: var(--vu-space-3);
    }
    /* The row is the sheet here, so it has the background and the round corners, not its cells. */
    :host([stacked][variant="elevated"]) tbody > .row {
      background: linear-gradient(var(--cell-tint) 0 0) var(--table-bg);
    }
    :host([stacked][variant="elevated"]) tbody > .row > * {
      background: none;
      border-radius: 0;
    }
    :host([stacked][variant="elevated"]) tbody > .row:first-child {
      border-start-start-radius: var(--table-body-radius);
      border-start-end-radius: var(--table-body-radius);
    }
    :host([stacked][variant="elevated"]) tbody > .row:last-child {
      border-end-start-radius: var(--table-body-radius);
      border-end-end-radius: var(--table-body-radius);
    }
    :host([stacked]:not([flush])) tbody > .row:not(:last-child) {
      border-block-end: var(--table-line);
    }
    :host([stacked]) tbody > .row > * {
      display: flex;
      flex: 1 0 100%;
      gap: var(--vu-space-3);
      justify-content: space-between;
      align-items: center;
      box-sizing: border-box;
      /* Same line height with and without a chip. */
      min-block-size: var(--vu-space-8);
      padding-block: var(--vu-space-half);
      border: 0;
      text-align: end;
      overflow-wrap: anywhere;
    }
    :host([stacked]) .cell-label {
      display: block;
      flex: none;
      max-inline-size: 50%;
      color: var(--vu-color-muted);
      font-weight: var(--vu-font-weight-medium);
      text-align: start;
    }
    /* The checkbox shares a line with the first value. */
    :host([stacked]) tbody > .row > .select-cell {
      flex: none;
      inline-size: auto;
    }
    :host([stacked]) tbody > .row > .select-cell + * {
      flex: 1 1 0;
      padding-inline-start: var(--vu-space-3);
    }
    /* The row header is the title of the entry, so it needs no label. */
    :host([stacked]) tbody > .row > th {
      justify-content: flex-start;
      font-weight: var(--vu-font-weight-semibold);
      text-align: start;
    }
    :host([stacked]) th > .cell-label {
      display: none;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .sort-icon,
    [part~="sort-button"] {
      transition-duration: var(--vu-duration-instant);
    }
  }

  @media (forced-colors: active) {
    [part="base"] {
      border-color: CanvasText;
    }
    [part~="sort-button"]:focus-visible,
    [part="scroller"]:focus-visible {
      outline: var(--vu-border-width-emphasis) solid Highlight;
      outline-offset: -2px;
    }
  }
`;
