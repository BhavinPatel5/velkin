import { css } from "lit";
import { forcedColorsFocusRing } from "../internals/styles/forced-colors.css.js";

export const sessionStatusStyles = css`
  :host {
    display: inline-flex;
    vertical-align: middle;
    max-inline-size: 100%;
    font-family: var(--vu-font-sans);
    font-size: var(--vu-font-size-xs);
    --step-mark-size: 0.875rem;
  }

  :host([hidden]) {
    display: none !important;
  }

  [part="base"] {
    display: inline-flex;
    align-items: center;
    gap: var(--vu-space-1-5);
    min-inline-size: 0;
    block-size: calc(var(--vu-spacing) * 6.5);
    padding-inline: var(--vu-space-2) var(--vu-space-1);
    border-radius: var(--vu-radius-full);
    background: var(--vu-color-fill-secondary);
    color: var(--vu-color-foreground);
  }

  [part="base"]:not(.has-stop) {
    padding-inline-end: var(--vu-space-2-5);
  }

  .run-mark {
    display: inline-flex;
  }

  [part="label"] {
    position: relative;
    min-inline-size: 0;
    overflow: hidden;
    white-space: nowrap;
  }

  .words {
    display: block;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  :host([status="waiting"]) [part="label"] {
    color: var(--vu-color-warning-text);
    font-weight: var(--vu-font-weight-medium);
  }

  :host([status="error"]) [part="label"] {
    color: var(--vu-color-danger-text);
  }

  [part="elapsed"] {
    color: var(--vu-color-muted);
    font-variant-numeric: tabular-nums;
  }

  [part="stop"] {
    display: inline-grid;
    place-items: center;
    inline-size: calc(var(--vu-spacing) * 5);
    block-size: calc(var(--vu-spacing) * 5);
    padding: 0;
    border: 0;
    border-radius: var(--vu-radius-full);
    background: var(--vu-color-foreground);
    color: var(--vu-color-background);
    font-size: 0.5625rem;
    cursor: pointer;
  }

  [part="stop"]:focus-visible {
    outline: none;
    box-shadow: var(--vu-focus-ring);
  }

  ${forcedColorsFocusRing('[part="stop"]:focus-visible')}

  @media (hover: hover) {
    [part="stop"]:hover {
      background: color-mix(in oklab, var(--vu-color-foreground) 82%, transparent);
    }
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
