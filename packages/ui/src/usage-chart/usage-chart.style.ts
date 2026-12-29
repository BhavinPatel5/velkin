import { css } from "lit";
import { chartEntrance } from "../internals/styles/chart-entrance.css.js";
import { forcedColorsFocusRing } from "../internals/styles/forced-colors.css.js";
import { digitStyles } from "../internals/styles/rolling-digits.css.js";

const usageChartBaseStyles = css`
  :host {
    display: block;
    font-family: var(--vu-font-sans);
    color: var(--vu-color-foreground);
  }

  :host([hidden]) {
    display: none !important;
  }

  [part="base"] {
    display: grid;
    gap: var(--vu-space-3);
    margin: 0;
    padding: var(--vu-space-4);
    border: var(--vu-border-width) solid var(--vu-color-border);
    border-radius: var(--vu-radius-xl);
    background: var(--vu-color-surface);
  }

  figcaption {
    display: grid;
    gap: 2px;
  }

  .heading,
  .period {
    color: var(--vu-color-muted);
    font-size: var(--vu-font-size-xs);
  }

  [part="total"] {
    font-size: var(--vu-font-size-2xl, 1.75rem);
    font-weight: var(--vu-font-weight-semibold);
    font-variant-numeric: tabular-nums;
    letter-spacing: -0.01em;
  }

  .plot-wrap {
    position: relative;
  }

  [part="plot"] {
    display: block;
    /* The plot mirrors itself under RTL; text anchors stay physical. */
    direction: ltr;
    inline-size: 100%;
    block-size: 160px;
    overflow: visible;
    border-radius: var(--vu-radius-sm);
  }

  [part="plot"]:focus-visible {
    outline: none;
    box-shadow: var(--vu-focus-ring);
  }

  .grid {
    stroke: var(--vu-color-separator);
    stroke-width: 1;
    vector-effect: non-scaling-stroke;
  }

  .tick {
    fill: var(--vu-color-muted);
    font-size: 11px;
    font-variant-numeric: tabular-nums;
  }

  .hit {
    fill: transparent;
  }

  .bar {
    fill: var(--vu-color-accent);
  }

  .col:not(.active) .bar {
    opacity: 0.85;
  }

  .col.active .hit {
    fill: color-mix(in oklab, var(--vu-color-foreground) 5%, transparent);
  }

  .col.active .bar {
    opacity: 1;
  }

  [part="tooltip"] {
    position: absolute;
    inset-block-start: 0;
    transform: translate(-50%, -100%);
    display: grid;
    gap: 2px;
    padding: var(--vu-space-1-5) var(--vu-space-2);
    border-radius: var(--vu-radius-sm);
    background: var(--vu-color-surface);
    box-shadow: var(--vu-shadow-2);
    font-size: var(--vu-font-size-xs);
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
    pointer-events: none;
  }

  .tip-label {
    color: var(--vu-color-muted);
  }

  .empty {
    margin: 0;
    color: var(--vu-color-muted);
  }

  .visually-hidden {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
`;

export const usageChartStyles = [
  usageChartBaseStyles,
  digitStyles,
  chartEntrance("usage-bar", "[data-entering] .bar", "grow"),
  forcedColorsFocusRing('[part="plot"]:focus-visible'),
];
