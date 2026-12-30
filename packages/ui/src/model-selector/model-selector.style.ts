import { css } from "lit";
import { labelSwapBox, labelSwapStyles } from "../internals/controllers/label-swap.js";

export const modelSelectorStyles = css`
  ${labelSwapStyles}
  ${labelSwapBox}

  :host {
    display: inline-flex;
    align-items: center;
    gap: var(--vu-space-1);
    /* In a full row the label is cut, so the selector does not push others away. */
    min-inline-size: 0;
    max-inline-size: 100%;
    font-family: var(--vu-font-sans);
    vertical-align: middle;
  }

  :host([hidden]) {
    display: none !important;
  }

  .trigger-label {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    max-inline-size: 14rem;
  }

  .effort-label {
    color: var(--vu-color-muted);
  }

  /* Pop-up button chevron pair, quieter than the label. */
  .chevron {
    color: var(--vu-color-muted);
    font-size: 0.85em;
  }

  vu-dropdown {
    min-inline-size: 0;
  }

  /* Section headings inside the menu (same recipe as the context menu's). */
  .group-label {
    display: block;
    padding: var(--vu-space-2) var(--vu-space-3) var(--vu-space-half);
    font-size: var(--vu-font-size-xs);
    font-weight: var(--vu-font-weight-semibold);
    color: var(--vu-color-muted);
    pointer-events: none;
  }

  .group-label:first-child {
    padding-block-start: var(--vu-space-1);
  }
`;
