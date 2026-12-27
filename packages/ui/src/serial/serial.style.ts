import { css } from "lit";
import { fieldChromeVariantStyles } from "../internals/form/field-chrome.style.js";
import { fieldValidationStyles } from "../internals/form/field-validation.style.js";
import { successLineStyles } from "../internals/form/success-line.js";
import { fieldToneSoftHost } from "../internals/styles/field-tone-soft.css.js";
import { controlSizeMetricsTokens } from "../internals/styles/control-size-metrics.css.js";
import { fieldShell, fieldShellTokens } from "../internals/styles/field-shell.css.js";

export const serialStyles = css`
  ${fieldValidationStyles}
  ${fieldChromeVariantStyles}
  ${fieldToneSoftHost}
  ${controlSizeMetricsTokens}
  ${fieldShellTokens}
  ${successLineStyles}

  :host {
    display: inline-block;
    box-sizing: border-box;
    position: relative;
    font-family: var(--vu-font-sans);
    font-size: var(--vu-csm-field-font-size);
    font-weight: var(--vu-font-weight-normal);
    line-height: var(--vu-line-height-snug);
    letter-spacing: var(--vu-letter-spacing-normal);
    -webkit-tap-highlight-color: transparent;

    --serial-soft: var(--fc-soft);
    --serial-soft-hover: var(--fc-soft-hover);
    --serial-cell-size: var(--vu-csm-field-min-block-size);
    --serial-cell-font: var(--vu-csm-field-font-size);
    /* Monotonic gap scale: cells sm 4 / md 6 / lg 8, groups sm 8 / md 12 / lg 16. */
    --serial-gap: var(--vu-space-1-5);
    --serial-group-gap: var(--vu-space-3);
    --serial-field-gap: var(--vu-csm-field-gap);

    --serial-bg: var(--fc-bg);
    --serial-fg: var(--fc-fg);
    --serial-radius: var(--fc-radius);

    /* Each cell is a Role E shell (fieldShell): one height, hover edge, ring, read-only. */
    --field-shell-bg: var(--serial-bg);
    --field-shell-fg: var(--serial-fg);
    --field-shell-radius: var(--serial-radius);
    --field-shell-block-size: var(--serial-cell-size);
  }

  :host([readonly]) .serial-label {
    cursor: default;
  }

  :host([block]) {
    display: block;
    inline-size: 100%;
  }

  :host([size="sm"]) {
    --serial-gap: var(--vu-space-1);
    --serial-group-gap: var(--vu-space-2);
  }

  :host([size="lg"]) {
    --serial-gap: var(--vu-space-2);
    --serial-group-gap: var(--vu-space-4);
  }

  .serial-field {
    display: flex;
    flex-direction: column;
    align-items: stretch;
    gap: var(--serial-field-gap);
  }

  .serial-label {
    display: block;
    color: var(--vu-color-foreground);
    font-weight: var(--vu-font-weight-normal);
    font-size: inherit;
    line-height: var(--vu-line-height-snug);
    text-align: start;
    cursor: default;
  }

  .serial-label[hidden] {
    display: none;
  }

  :host:not(:has([slot="label"])) .serial-label:not(:has([part="text"])) {
    display: none;
  }
  :host([data-vu-slots]:not([data-vu-slots~="label"])) .serial-label:not(:has([part="text"])) {
    display: none;
  }

  ::slotted(*) {
    font-size: inherit;
    line-height: var(--vu-line-height-snug);
  }

  .serial-cells {
    display: inline-flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: center;
    gap: var(--serial-group-gap);
    inline-size: fit-content;
    max-inline-size: 100%;
  }

  :host([block]) .serial-cells {
    justify-content: space-between;
    inline-size: 100%;
  }

  /* A key keeps its written order under dir="rtl": groups AND the cells inside each group run
     left-to-right (row-reverse here only flipped the groups, so each group read backwards). The
     row itself still sits at the inline start of the field. */
  :dir(rtl) .serial-cells {
    direction: ltr;
  }

  .serial-cells.shake {
    animation: serial-shake var(--vu-duration-normal) var(--vu-ease-out-cubic);
    animation-iteration-count: 1;
  }

  @keyframes serial-shake {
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

  .serial-group {
    display: inline-flex;
    flex-wrap: wrap;
    max-inline-size: 100%;
    align-items: center;
    gap: var(--serial-gap);
  }

  .serial-separator {
    font-size: var(--serial-cell-font);
    font-weight: var(--vu-font-weight-medium);
    line-height: var(--vu-line-height-none);
    color: var(--vu-color-muted);
    user-select: none;
    padding-inline: var(--vu-space-half);
  }

  ${fieldShell(".serial-cell")}

  .serial-cell {
    inline-size: var(--serial-cell-size);
    padding: 0;
    margin: 0;
    text-align: center;
    font-family: var(--vu-font-mono, var(--vu-font-sans));
    font-variant-numeric: tabular-nums;
    font-size: var(--serial-cell-font);
    font-weight: var(--vu-font-weight-medium);
    line-height: var(--vu-line-height-none);
    caret-color: var(--fc-interaction-color);
  }

  /* The fieldShell ring (box-shadow on :focus-within) replaces the UA outline. */
  .serial-cell:focus-visible {
    outline: none;
  }

  /* Accepted: green edges and a line that says so, never the colour alone. */
  :host([status="success"]) .serial-cell {
    --field-shell-edge: var(--vu-color-success);
  }

  @media (prefers-contrast: more) {
    .serial-cell {
      --field-shell-border-width: var(--vu-border-width-emphasis);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .serial-cells.shake {
      animation: none;
    }
  }
`;
