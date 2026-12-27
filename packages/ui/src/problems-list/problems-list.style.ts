import { css } from "lit";
import { drawnMarkStyles } from "../internals/styles/drawn-mark.css.js";
import { forcedColorsFocusRing } from "../internals/styles/forced-colors.css.js";

export const problemsListStyles = css`
  ${drawnMarkStyles}

  :host {
    display: block;
    font-family: var(--vu-font-sans);
    font-size: var(--vu-font-size-xs);
    color: var(--vu-color-foreground);
  }

  :host([hidden]) {
    display: none !important;
  }

  [part="base"] {
    position: relative;
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: var(--vu-space-1);
  }

  [part="filters"] {
    display: flex;
    flex-wrap: wrap;
    gap: var(--vu-space-1);
    padding: var(--vu-space-1) var(--vu-space-2);
  }

  .filter {
    display: inline-flex;
    align-items: center;
    gap: var(--vu-space-1);
    padding: 2px var(--vu-space-2);
    border: var(--vu-border-width) solid var(--vu-color-border);
    border-radius: var(--vu-radius-full);
    background: transparent;
    color: var(--vu-color-muted);
    font: inherit;
    cursor: pointer;
  }

  .filter[aria-pressed="true"] {
    border-color: transparent;
    background: var(--vu-color-fill-secondary);
    color: var(--vu-color-foreground);
  }

  .filter:focus-visible {
    outline: none;
    box-shadow: var(--vu-focus-ring);
  }

  ${forcedColorsFocusRing(".filter:focus-visible")}

  .filter[data-severity="error"] vu-icon,
  [data-severity="error"] .sev {
    color: var(--vu-color-danger-text);
  }

  .filter[data-severity="warning"] vu-icon,
  [data-severity="warning"] .sev {
    color: var(--vu-color-warning-text);
  }

  .filter[data-severity="info"] vu-icon,
  [data-severity="info"] .sev {
    color: var(--vu-color-accent-text);
  }

  .fixed-mark {
    flex: 0 0 auto;
    color: var(--vu-color-success-text);
  }

  .groups,
  .rows {
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .group-head {
    block-size: calc(var(--vu-spacing) * 6.5);
    padding-inline: var(--vu-space-2);
  }

  @media (hover: hover) {
    .group-head:hover,
    [part="problem"]:hover {
      background: var(--vu-color-fill-secondary);
    }
  }

  .chevron {
    flex: 0 0 auto;
    color: var(--vu-color-muted);
    font-size: 0.75rem;
    transition: transform var(--vu-duration-fast) var(--vu-ease-out-cubic);
  }

  .chevron.open {
    transform: rotate(90deg);
  }

  :host(:dir(rtl)) .chevron:not(.open) {
    transform: scaleX(-1);
  }

  .file {
    flex: 0 1 auto;
    font-weight: var(--vu-font-weight-medium);
  }

  .dir {
    flex: 0 1 auto;
  }

  .count {
    flex: 0 0 auto;
    margin-inline-start: auto;
    min-inline-size: 1.125rem;
    padding-inline: var(--vu-space-1);
    border-radius: var(--vu-radius-full);
    background: var(--vu-color-fill-secondary);
    color: var(--vu-color-muted);
    font-size: var(--vu-font-size-2xs);
    text-align: center;
  }

  [part="problem"] {
    display: flex;
    align-items: center;
    gap: var(--vu-space-1);
    padding-inline: calc(var(--vu-space-2) + 1rem) var(--vu-space-1);
    min-block-size: calc(var(--vu-spacing) * 6.5);
  }

  .message {
    flex: 0 1 auto;
  }

  .source,
  .where {
    flex: 0 0 auto;
    white-space: nowrap;
  }

  .fix {
    opacity: 0;
  }

  [part="problem"]:hover .fix,
  [part="problem"]:focus-within .fix {
    opacity: 1;
  }

  @media (hover: none) {
    .fix {
      opacity: 1;
    }
  }

  .fix:hover {
    color: var(--vu-color-accent-text);
  }

  .empty {
    margin: 0;
    padding: var(--vu-space-3) var(--vu-space-2);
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
