import { css } from "lit";
import { fieldChromeVariantStyles } from "../internals/form/field-chrome.style.js";
import { fieldValidationStyles } from "../internals/form/field-validation.style.js";
import { successLineStyles } from "../internals/form/success-line.js";
import { fieldToneSoftHost } from "../internals/styles/field-tone-soft.css.js";
import { controlSizeMetricsTokens } from "../internals/styles/control-size-metrics.css.js";
import { fieldShell, fieldShellTokens } from "../internals/styles/field-shell.css.js";

export const otpStyles = css`
  ${fieldValidationStyles}
  ${fieldChromeVariantStyles}
  ${fieldToneSoftHost}
  ${controlSizeMetricsTokens}
  ${fieldShellTokens}
  ${successLineStyles}

  :host {
    display: inline-block;
    box-sizing: border-box;
    max-inline-size: 100%;
    position: relative;
    font-family: var(--vu-font-sans);
    font-size: var(--vu-csm-field-font-size);
    font-weight: var(--vu-font-weight-normal);
    line-height: var(--vu-line-height-snug);
    letter-spacing: var(--vu-letter-spacing-normal);
    -webkit-tap-highlight-color: transparent;

    --otp-soft: var(--fc-soft);
    --otp-soft-hover: var(--fc-soft-hover);
    --otp-cell-size: var(--vu-space-10);
    --otp-cell-font: var(--vu-font-size-lg);
    --otp-gap: var(--vu-space-2);
    --otp-field-gap: var(--vu-space-1);

    --otp-bg: var(--fc-bg);
    --otp-fg: var(--fc-fg);
    --otp-radius: var(--fc-radius);

    /* Each cell is a Role E shell (fieldShell): one height, hover edge, ring, read-only. */
    --field-shell-bg: var(--otp-bg);
    --field-shell-fg: var(--otp-fg);
    --field-shell-radius: var(--otp-radius);
    --field-shell-block-size: var(--otp-cell-size);
  }

  :host([readonly]) .otp-label {
    cursor: default;
  }

  :host([block]) {
    display: block;
    inline-size: 100%;
  }

  :host([size="sm"]) {
    --otp-cell-size: var(--vu-space-8);
    --otp-cell-font: var(--vu-font-size-md);
    --otp-gap: var(--vu-space-1-5);
  }

  :host([size="lg"]) {
    --otp-cell-size: var(--vu-space-12);
    --otp-cell-font: var(--vu-font-size-xl);
  }

  .otp-field {
    display: flex;
    flex-direction: column;
    align-items: stretch;
    gap: var(--otp-field-gap);
  }

  .otp-label {
    display: block;
    color: var(--vu-color-foreground);
    font-weight: var(--vu-font-weight-medium);
    font-size: inherit;
    line-height: var(--vu-line-height-snug);
    text-align: start;
    cursor: default;
  }

  .otp-label[hidden] {
    display: none;
  }

  :host:not(:has([slot="label"])) .otp-label:not(:has([part="text"])) {
    display: none;
  }
  :host([data-vu-slots]:not([data-vu-slots~="label"])) .otp-label:not(:has([part="text"])) {
    display: none;
  }

  ::slotted(*) {
    font-size: inherit;
    line-height: var(--vu-line-height-snug);
  }

  .otp-cells {
    display: inline-flex;
    flex-wrap: nowrap;
    align-items: center;
    justify-content: center;
    gap: var(--otp-gap);
    inline-size: fit-content;
    max-inline-size: 100%;
  }

  :host([block]) .otp-cells {
    justify-content: space-between;
    inline-size: 100%;
  }

  :dir(rtl) .otp-cells {
    flex-direction: row-reverse;
  }

  .otp-cells.shake {
    animation: otp-shake var(--vu-duration-normal) var(--vu-ease-out-cubic);
    animation-iteration-count: 1;
  }

  @keyframes otp-shake {
    0% {
      transform: translateX(0);
    }
    25% {
      transform: translateX(calc(-1 * var(--vu-space-0-75)));
    }
    50% {
      transform: translateX(var(--vu-space-0-75));
    }
    75% {
      transform: translateX(calc(-1 * var(--vu-space-0-75)));
    }
    100% {
      transform: translateX(0);
    }
  }

  ${fieldShell(".otp-cell")}

  /* Chunk break (3·3 for six digits): a wider gap instead of a glyph, so the code still reads
     and pastes as one string. */
  .otp-cell.group-end {
    margin-inline-end: var(--vu-space-2);
  }

  /* RTL lays the row out reversed (codes stay left-to-right), so the gap sits on the start side. */
  :dir(rtl) .otp-cell.group-end {
    margin-inline-end: 0;
    margin-inline-start: var(--vu-space-2);
  }

  .otp-cell {
    inline-size: calc(var(--otp-cell-size) * 0.95);
    /* Long codes shrink their cells in a narrow card, down to the smallest touch target. */
    min-inline-size: var(--vu-target-min);
    padding: 0;
    margin: 0;
    text-align: center;
    font-family: var(--vu-font-sans);
    font-size: var(--otp-cell-font);
    font-weight: var(--vu-font-weight-semibold);
    line-height: var(--vu-line-height-none);
    caret-color: var(--fc-interaction-color);
  }

  /* The fieldShell ring (box-shadow on :focus-within) replaces the UA outline. */
  .otp-cell:focus-visible {
    outline: none;
  }

  /* Accepted: green edges and a line that says so, never the colour alone. */
  :host([status="success"]) .otp-cell {
    --field-shell-edge: var(--vu-color-success);
  }

  @media (prefers-contrast: more) {
    .otp-cell {
      --field-shell-border-width: var(--vu-border-width-emphasis);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .otp-cells.shake {
      animation: none;
    }
  }
`;
