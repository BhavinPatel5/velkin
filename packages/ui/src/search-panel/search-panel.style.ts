import { css } from "lit";
import { forcedColorsFocusRing } from "../internals/styles/forced-colors.css.js";
import { digitStyles } from "../internals/styles/rolling-digits.css.js";
import { targetHitBox } from "../internals/styles/icon-button.css.js";

export const searchPanelStyles = css`
  ${digitStyles}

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
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: var(--vu-space-1);
  }

  .fields {
    display: flex;
    align-items: flex-start;
    gap: 2px;
    padding: var(--vu-space-2) var(--vu-space-2) var(--vu-space-1) var(--vu-space-1);
  }

  .expand {
    block-size: calc(var(--vu-spacing) * 7);
  }

  .field-stack {
    display: grid;
    flex: 1 1 auto;
    gap: var(--vu-space-1);
    min-inline-size: 0;
  }

  .field {
    display: flex;
    align-items: center;
    gap: 1px;
    padding-inline-end: 2px;
    /* Gray search field, as vu-chat-history; the edge only appears on focus. */
    border: var(--vu-border-width) solid transparent;
    border-radius: calc(var(--vu-radius) * 0.8);
    background: var(--vu-color-fill-secondary);
  }

  .field:focus-within {
    border-color: var(--vu-color-field-border-focus);
    box-shadow: var(--vu-focus-ring);
  }

  ${forcedColorsFocusRing(".field:focus-within")}

  .field input {
    flex: 1 1 auto;
    min-inline-size: 0;
    block-size: calc(var(--vu-spacing) * 6.5);
    padding-inline: var(--vu-space-2);
    border: 0;
    outline: none;
    background: transparent;
    color: inherit;
    font: inherit;
  }

  .field input::-webkit-search-cancel-button {
    display: none;
  }

  .opt {
    position: relative;
    flex: 0 0 auto;
    min-inline-size: 1.375rem;
    block-size: 1.375rem;
    padding-inline: 3px;
    border: var(--vu-border-width) solid transparent;
    border-radius: var(--vu-radius-sm);
    background: transparent;
    color: var(--vu-color-muted);
    font-family: var(--vu-font-mono);
    font-size: var(--vu-font-size-2xs);
    cursor: pointer;
  }

  ${targetHitBox(".opt")}

  .opt[aria-pressed="true"] {
    border-color: var(--vu-color-accent);
    background: color-mix(in oklab, var(--vu-color-accent) 14%, transparent);
    color: var(--vu-color-accent-soft-foreground);
  }

  .opt:focus-visible {
    outline: none;
    box-shadow: var(--vu-focus-ring);
  }

  ${forcedColorsFocusRing(".opt:focus-visible")}

  .icon-btn:disabled {
    opacity: 0.4;
    cursor: default;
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

  [part="summary"] {
    margin: 0;
    padding-inline: var(--vu-space-3);
  }

  .groups,
  .rows {
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .head,
  [part="match"] {
    display: flex;
    align-items: center;
    gap: var(--vu-space-1);
    min-block-size: calc(var(--vu-spacing) * 6.5);
    margin-inline: var(--vu-space-1);
    padding-inline: var(--vu-space-1);
    border-radius: calc(var(--vu-radius) * 0.8);
  }

  [part="match"] {
    padding-inline-start: calc(var(--vu-space-1) + 1rem);
  }

  @media (hover: hover) {
    .head:hover,
    [part="match"]:hover {
      background: var(--vu-color-fill-secondary);
    }
  }

  .file {
    flex: 0 1 auto;
    font-weight: var(--vu-font-weight-medium);
  }

  .dir {
    flex: 0 1 auto;
  }
  .file,
  .dir {
    unicode-bidi: plaintext;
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

  /* Code and the option marks read left to right in right-to-left pages too. */
  .line,
  .opt {
    direction: ltr;
    unicode-bidi: isolate;
  }
  :host(:dir(rtl)) .line {
    text-align: right;
  }

  .line {
    flex: 1 1 auto;
    font-family: var(--vu-font-mono);
    font-size: var(--vu-font-size-2xs);
  }

  mark {
    border-radius: 2px;
    background: color-mix(in oklab, var(--vu-color-warning) 32%, transparent);
    color: inherit;
  }

  del {
    background: var(--vu-color-danger-soft);
    color: var(--vu-color-danger-soft-foreground);
  }

  ins {
    background: var(--vu-color-success-soft);
    color: var(--vu-color-success-soft-foreground);
    text-decoration: none;
  }

  .ln {
    flex: 0 0 auto;
    font-size: var(--vu-font-size-2xs);
    font-variant-numeric: tabular-nums;
  }
`;
