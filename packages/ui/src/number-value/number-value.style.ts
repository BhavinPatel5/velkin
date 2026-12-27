import { css } from "lit";
import { digitStyles } from "../internals/styles/rolling-digits.css.js";

export const numberValueStyles = css`
  ${digitStyles}

  :host {
    display: inline;
    font-variant-numeric: tabular-nums;
    --number-value-gap: 0.25em;
  }

  :host([hidden]) {
    display: none !important;
  }

  [part="base"] {
    white-space: nowrap;
  }

  /* "-5%" keeps its sign in front inside a right-to-left page. */
  [part="value"] {
    unicode-bidi: plaintext;
  }

  ::slotted([slot="start"]) {
    margin-inline-end: var(--number-value-gap);
  }
  ::slotted([slot="end"]) {
    margin-inline-start: var(--number-value-gap);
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
