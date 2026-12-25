import { css } from "lit";
import { fieldValidationStyles } from "../internals/form/field-validation.style.js";
import { controlSizeMetricsTokens } from "../internals/styles/control-size-metrics.css.js";

export const chipGroupStyles = css`
  ${fieldValidationStyles}
  ${controlSizeMetricsTokens}

  :host {
    display: block;
    box-sizing: border-box;
    min-inline-size: 0;
    font-family: var(--vu-font-sans);
    font-size: var(--vu-csm-field-font-size);
    color: var(--vu-color-foreground);
    --chip-group-gap: var(--vu-space-2);
  }

  :host([hidden]) {
    display: none !important;
  }

  :host([size="sm"]) {
    --chip-group-gap: var(--vu-space-1-5);
  }

  .chip-group-label {
    margin-block-end: var(--vu-space-1-5);
    font-weight: var(--vu-font-weight-semibold);
    line-height: var(--vu-line-height-snug);
  }
  .chip-group-label[aria-hidden="true"] {
    display: none;
  }
  :host([validationactive][showerrors]:is(:invalid, [invalid])) .chip-group-label {
    color: var(--field-error-fg);
  }

  [part="base"] {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--chip-group-gap);
    min-inline-size: 0;
  }
  /* Takes focus only when the last chip was removed. */
  [part="base"]:focus-visible {
    min-block-size: var(--vu-target-min);
    border-radius: var(--vu-radius-sm);
    outline: var(--vu-border-width-emphasis) solid var(--vu-color-focus);
    outline-offset: var(--vu-space-half);
  }

  .field-hint,
  .field-error-message {
    margin-block-start: var(--vu-space-1-5);
  }

  @media (forced-colors: active) {
    [part="base"]:focus-visible {
      outline-color: Highlight;
    }
  }
`;
