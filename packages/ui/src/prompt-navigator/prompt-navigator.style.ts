import { css } from "lit";
import { forcedColorsFocusRing } from "../internals/styles/forced-colors.css.js";
import { digitStyles } from "../internals/styles/rolling-digits.css.js";
import { softToolbar } from "../internals/styles/soft-toolbar.css.js";

export const promptNavigatorStyles = css`
  :host {
    display: inline-flex;
    vertical-align: middle;
    font-family: var(--vu-font-sans);
    font-size: var(--vu-font-size-xs);
  }

  :host([hidden]) {
    display: none !important;
  }

  [part="base"] {
    display: inline-flex;
    align-items: center;
    gap: 1px;
  }

  ${softToolbar('[part="base"]')}

  ${digitStyles}

  .step,
  .position {
    display: inline-grid;
    place-items: center;
    block-size: 1.5rem;
    padding: 0;
    border: 0;
    border-radius: var(--vu-radius-full);
    background: transparent;
    color: var(--vu-color-muted);
    font: inherit;
    cursor: pointer;
  }

  .step {
    inline-size: 1.5rem;
  }

  /* "3 / 4" must not turn into "4 / 3" in right-to-left pages. */
  .position {
    direction: ltr;
    unicode-bidi: isolate;
    min-inline-size: 2.75rem;
    padding-inline: var(--vu-space-1-5);
    color: var(--vu-color-foreground);
    font-variant-numeric: tabular-nums;
  }

  .step:disabled {
    opacity: 0.35;
    cursor: default;
  }

  @media (hover: hover) {
    .step:not(:disabled):hover,
    .position:hover {
      background: var(--vu-color-fill-secondary);
      color: var(--vu-color-foreground);
    }
  }

  .step:focus-visible,
  .position:focus-visible {
    outline: none;
    box-shadow: var(--vu-focus-ring);
  }

  ${forcedColorsFocusRing(".step:focus-visible, .position:focus-visible")}
`;
