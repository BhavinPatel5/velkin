import { css } from "lit";
import { drawnMarkStyles } from "../internals/styles/drawn-mark.css.js";
import { digitStyles } from "../internals/styles/rolling-digits.css.js";
import { forcedColorsFocusRing } from "../internals/styles/forced-colors.css.js";

export const fileChangesStyles = css`
  ${drawnMarkStyles}
  ${digitStyles}

  :host {
    display: block;
    /* In a grid or a row, wide content scrolls or is cut inside; it must not widen the page. */
    min-inline-size: 0;
    box-sizing: border-box;
    font-family: var(--vu-font-sans);
    color: var(--vu-color-foreground);
    --fc-font-size: var(--vu-font-size-sm);
    --fc-row: var(--vu-row-height-sm);
  }

  :host([size="sm"]) {
    --fc-font-size: var(--vu-font-size-xs);
  }

  :host([size="lg"]) {
    --fc-font-size: var(--vu-font-size-md);
    --fc-row: var(--vu-row-height-md);
  }

  :host([hidden]) {
    display: none !important;
  }

  [part="base"] {
    background: var(--vu-color-surface);
    border: var(--vu-border-width) solid var(--vu-color-border);
    border-radius: var(--vu-radius-xl);
    overflow: hidden;
  }

  [part="header"] {
    display: flex;
    /* The title is cut first. Only when it has no room left do the buttons move below it. */
    flex-wrap: wrap;
    align-items: center;
    gap: var(--vu-space-1) var(--vu-space-2-5);
    min-block-size: calc(var(--vu-space-1) * 10);
    padding-block: var(--vu-space-1);
    padding-inline: var(--vu-space-3) var(--vu-space-1);
    box-sizing: border-box;
    border-block-end: var(--vu-border-width) solid var(--vu-color-separator);
    font-size: var(--fc-font-size);
  }

  [part="title"] {
    flex: 1 1 4rem;
    min-inline-size: 0;
    max-inline-size: max-content;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-weight: var(--vu-font-weight-semibold);
  }

  [part="stats"],
  .counts {
    display: inline-flex;
    flex: none;
    /* The smaller mono digits stand on the baseline of the name beside them. */
    position: relative;
    inset-block-start: 1px;
    gap: var(--vu-space-1-5);
    font-family: var(--vu-font-mono);
    font-size: var(--vu-font-size-xs);
    font-variant-numeric: tabular-nums;
  }

  .added {
    color: var(--vu-color-success-text);
  }

  /* On the hover fill the plain success text falls below 4.5:1. */
  .file:hover .added {
    color: color-mix(in oklab, var(--vu-color-success-text) 80%, var(--vu-color-foreground));
  }

  .removed {
    color: var(--vu-color-danger-text);
  }

  .all-actions {
    display: flex;
    gap: var(--vu-space-half);
    margin-inline-start: auto;
  }

  .action-text {
    font-size: var(--vu-font-size-xs);
    font-weight: var(--vu-font-weight-medium);
    color: var(--vu-color-muted);
  }

  .action-text.strong {
    color: inherit;
    font-weight: var(--vu-font-weight-semibold);
  }

  [part="list"] {
    margin: 0;
    padding: var(--vu-space-1);
    list-style: none;
  }

  .file {
    display: flex;
    align-items: center;
    gap: var(--vu-space-1);
    border-radius: var(--vu-radius-md);
  }

  @media (hover: hover) {
    .file:hover {
      background: var(--vu-color-fill-secondary);
    }
  }

  .open {
    flex: 1 1 auto;
    min-inline-size: 0;
    display: flex;
    align-items: center;
    gap: var(--vu-space-2-5);
    min-block-size: var(--fc-row);
    padding-inline: var(--vu-space-2);
    border: 0;
    border-radius: inherit;
    background: transparent;
    color: inherit;
    font: inherit;
    font-size: var(--fc-font-size);
    text-align: start;
    cursor: pointer;
  }

  .open:focus-visible {
    outline: none;
    box-shadow: var(--vu-focus-ring);
  }

  ${forcedColorsFocusRing(".open:focus-visible")}

  /* A, M, D, R in a small tile tinted by the kind. */
  .kind {
    flex: 0 0 auto;
    display: grid;
    place-items: center;
    inline-size: 1.25rem;
    block-size: 1.25rem;
    border-radius: var(--vu-radius-sm);
    font-family: var(--vu-font-mono);
    font-size: var(--vu-font-size-2xs);
    font-weight: var(--vu-font-weight-bold);
    line-height: var(--vu-line-height-none);
    color: var(--vu-color-warning-soft-foreground);
    background: var(--vu-color-warning-soft);
  }

  .file[data-kind="added"] .kind {
    color: var(--vu-color-success-soft-foreground);
    background: var(--vu-color-success-soft);
  }

  .file[data-kind="deleted"] .kind {
    color: var(--vu-color-danger-soft-foreground);
    background: var(--vu-color-danger-soft);
  }

  .file[data-kind="renamed"] .kind {
    color: var(--vu-color-accent-soft-foreground);
    background: var(--vu-color-accent-soft);
  }

  /* File name first, its folder after it in secondary text (truncates first). */
  .path {
    flex: 1 1 auto;
    min-inline-size: 0;
    display: flex;
    align-items: baseline;
    gap: var(--vu-space-1-5);
    overflow: hidden;
    white-space: nowrap;
    direction: ltr;
    text-align: left;
  }

  /* Paths read left to right, but sit next to their badge. */
  :host(:dir(rtl)) .path {
    justify-content: safe flex-end;
  }

  .base {
    /* The folder gives way first. */
    flex: 0 1 auto;
    min-inline-size: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    font-weight: var(--vu-font-weight-medium);
  }

  .dir {
    flex-shrink: 999;
    min-inline-size: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    color: var(--vu-color-muted);
    font-size: var(--vu-font-size-xs);
    /* Shorter than the name's line, so the pair stays centred on the name. */
    line-height: 1.25;
  }

  .file[data-kind="deleted"] .base {
    text-decoration: line-through;
    text-decoration-color: color-mix(in oklab, var(--vu-color-danger-text) 60%, transparent);
  }

  /* As wide as two buttons in every row, so the counts stay in one column. */
  .outcome,
  .row-actions {
    box-sizing: border-box;
    flex: 0 0 auto;
    min-inline-size: calc(2 * var(--vu-control-height-sm) + var(--vu-space-half));
  }

  .outcome {
    display: flex;
    justify-content: flex-end;
    padding-inline-end: var(--vu-space-2);
  }

  .row-actions {
    display: flex;
    gap: var(--vu-space-half);
    opacity: 0;
    transition: opacity var(--vu-duration-fast) var(--vu-ease-out-cubic);
  }

  .row-actions vu-icon {
    color: var(--vu-color-muted);
  }

  /* Row actions show on hover and keyboard focus, and always on touch screens. */
  .file:hover .row-actions,
  .file:focus-within .row-actions {
    opacity: 1;
  }

  @media (hover: none) {
    .row-actions {
      opacity: 1;
    }
  }

  .decision {
    display: inline-flex;
    flex: 0 0 auto;
    align-items: center;
    gap: var(--vu-space-1);
    padding: 0 var(--vu-space-1-5);
    white-space: nowrap;
    border-radius: var(--vu-radius-full);
    background: var(--vu-color-fill-secondary);
    font-size: var(--vu-font-size-xs);
    font-weight: var(--vu-font-weight-medium);
  }

  /* Grey text instead of opacity, so a reviewed row stays readable. */
  .file.undone .open,
  .file.undone .counts > * {
    color: var(--vu-color-muted);
  }

  .file.undone .kind {
    color: var(--vu-color-muted);
    background: var(--vu-color-fill-secondary);
  }

  .visually-hidden {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }

  @media (prefers-reduced-motion: reduce) {
    .row-actions {
      transition: none;
    }
  }

  .scopes {
    display: block;
    /* A block tab is as wide as its parent, which leaves no room for the margin. */
    inline-size: auto;
    margin: var(--vu-space-2) var(--vu-space-3) var(--vu-space-1);
    --tab-item-pad: 0 var(--vu-space-1-5);
  }
  /* Each as wide as its name, so in a narrow panel a long one is not cut beside a short one. */
  .scopes::part(base) {
    flex: 1 1 max-content;
  }

  /* Signed counts ("+5", "−4") keep the sign in front in right-to-left layouts. */
  .added,
  .removed {
    unicode-bidi: isolate;
    direction: ltr;
  }
`;
