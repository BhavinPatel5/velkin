import { css } from "lit";
import { labelSwapBox, labelSwapStyles } from "../internals/controllers/label-swap.js";

export const modePickerStyles = css`
  ${labelSwapStyles}
  ${labelSwapBox}

  :host {
    display: inline-flex;
    vertical-align: middle;
    /* In a full row the label is cut, so the picker does not push others away. */
    min-inline-size: 0;
    max-inline-size: 100%;
    font-family: var(--vu-font-sans);
  }

  :host([hidden]) {
    display: none !important;
  }

  .trigger-label {
    overflow: hidden;
    max-inline-size: 12rem;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .chevron {
    color: var(--vu-color-muted);
    font-size: 0.85em;
  }

  vu-dropdown {
    min-inline-size: 0;
  }

  /* A mode that plans reads in the accent; one that acts without asking stays visibly amber. */
  .tone-accent {
    --btn-soft-fg: var(--vu-color-accent-text);
  }

  .tone-warning {
    --btn-soft-fg: var(--vu-color-warning-text);
  }

  .footer {
    display: flex;
    align-items: center;
    gap: var(--vu-space-1-5);
    margin-block-start: var(--vu-space-1);
    padding: var(--vu-space-2) var(--vu-space-3) var(--vu-space-1);
    border-block-start: var(--vu-border-width) solid var(--vu-color-separator);
    color: var(--vu-color-muted);
    font-size: var(--vu-font-size-xs);
  }
`;
