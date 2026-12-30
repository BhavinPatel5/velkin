import { css } from "lit";
import { directionHost } from "../internals/styles/direction.css.js";
import { forcedColorsFocusRing } from "../internals/styles/forced-colors.css.js";
import { digitStyles } from "../internals/styles/rolling-digits.css.js";

export const contextMeterStyles = css`
  ${directionHost}
  ${digitStyles}

  :host {
    display: inline-flex;
    vertical-align: middle;
    font-family: var(--vu-font-sans);
    --meter-size: 1.125rem;
  }

  :host([size="sm"]) {
    --meter-size: 0.9375rem;
  }

  :host([hidden]) {
    display: none !important;
  }

  /* Not a line of text, which has room for descenders and would push the ring up. */
  vu-tooltip {
    display: flex;
  }

  .meter {
    display: inline-flex;
    align-items: center;
    gap: var(--vu-space-1);
    padding: var(--vu-space-half) var(--vu-space-1);
    border-radius: var(--vu-radius-full);
    color: var(--vu-color-muted);
    font-size: var(--vu-font-size-xs);
    font-weight: var(--vu-font-weight-normal);
    font-variant-numeric: tabular-nums;
    cursor: default;
    outline: none;
  }

  .meter:focus-visible {
    box-shadow: var(--vu-focus-ring);
  }

  ${forcedColorsFocusRing(".meter:focus-visible")}

  @media (hover: hover) {
    .meter:hover {
      background: var(--vu-color-fill-secondary);
    }
  }

  svg {
    inline-size: var(--meter-size);
    block-size: var(--meter-size);
    transform: rotate(-90deg);
    fill: none;
    stroke-width: 2.5;
  }

  :host(:dir(rtl)) svg {
    transform: rotate(-90deg) scaleY(-1);
  }

  .compact {
    stroke: var(--vu-color-foreground);
    stroke-width: 1.25;
    opacity: 0.7;
  }

  .track {
    stroke: var(--vu-color-fill);
  }

  .value {
    stroke: var(--vu-color-accent);
    stroke-linecap: round;
    stroke-dasharray: 100;
    transition:
      stroke-dashoffset var(--vu-duration-slow) var(--vu-ease-out-cubic),
      stroke var(--vu-duration-normal) var(--vu-ease-out-cubic);
  }

  .warn .value {
    stroke: var(--vu-color-warning);
  }

  .warn [part="value"] {
    color: var(--vu-color-warning-text);
  }

  .full .value {
    stroke: var(--vu-color-danger);
  }

  .full [part="value"] {
    color: var(--vu-color-danger-text);
  }

  .details {
    display: grid;
    gap: var(--vu-space-2);
    min-inline-size: 12rem;
    font-size: var(--vu-font-size-xs);
  }

  .title {
    display: flex;
    justify-content: space-between;
    gap: var(--vu-space-3);
  }

  .title span {
    color: var(--vu-color-muted);
    font-variant-numeric: tabular-nums;
  }

  .parts {
    display: grid;
    gap: var(--vu-space-1-5);
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .parts li {
    display: grid;
    grid-template-columns: 1fr auto;
    gap: 2px var(--vu-space-3);
  }

  .part-value {
    color: var(--vu-color-muted);
    font-variant-numeric: tabular-nums;
  }

  .bar {
    grid-column: 1 / -1;
    block-size: 3px;
    border-radius: var(--vu-radius-full);
    background: var(--vu-color-fill);
    overflow: hidden;
  }

  .bar > span {
    display: block;
    block-size: 100%;
    border-radius: inherit;
    background: var(--vu-color-accent);
    translate: calc(var(--vu-dir) * (var(--share) - 1) * 100%) 0;
    transition: translate var(--vu-duration-slow) var(--vu-ease-out-cubic);
  }

  .hint {
    margin: 0;
    color: var(--vu-color-muted);
  }

  @media (prefers-reduced-motion: reduce) {
    .value,
    .bar > span {
      transition: none;
    }
  }
`;
