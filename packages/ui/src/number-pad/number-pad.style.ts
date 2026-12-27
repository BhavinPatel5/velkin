import { css } from "lit";
import { fieldValidationStyles } from "../internals/form/field-validation.style.js";
import { controlSizeMetricsTokens } from "../internals/styles/control-size-metrics.css.js";
import { forcedColorsFocusRing } from "../internals/styles/forced-colors.css.js";
import { pressFeedback, pressFeedbackTokens } from "../internals/styles/press-feedback.css.js";

export const numberPadStyles = css`
  ${fieldValidationStyles}
  ${controlSizeMetricsTokens}
  ${pressFeedbackTokens}

  :host {
    display: inline-block;
    box-sizing: border-box;
    inline-size: calc(var(--number-pad-key-size) * 4.25);
    max-inline-size: 100%;
    font-family: var(--vu-font-sans);
    font-size: var(--vu-csm-field-font-size);
    color: var(--vu-color-foreground);
    -webkit-tap-highlight-color: transparent;
    --number-pad-key-size: 3.5rem;
    --number-pad-key-radius: var(--vu-radius-lg);
    --number-pad-gap: var(--vu-space-2);
    --_key-font-size: 1.5rem;
    --_display-font-size: 2.25rem;
    --_dot-size: 0.75rem;
  }
  :host([hidden]) {
    display: none !important;
  }
  :host([size="sm"]) {
    --number-pad-key-size: 2.75rem;
    --number-pad-gap: var(--vu-space-1-5);
    --_key-font-size: 1.25rem;
    --_display-font-size: 1.75rem;
    --_dot-size: 0.625rem;
  }
  :host([size="lg"]) {
    --number-pad-key-size: 4.5rem;
    --number-pad-gap: var(--vu-space-3);
    --_key-font-size: 1.875rem;
    --_display-font-size: 3rem;
    --_dot-size: 0.875rem;
  }

  .field {
    display: flex;
    flex-direction: column;
    gap: var(--vu-space-3);
  }

  .pad-label {
    text-align: center;
    line-height: var(--vu-line-height-snug);
  }
  .pad-label[aria-hidden="true"] {
    display: none;
  }
  :host([validationactive][showerrors]:is(:invalid, [invalid])) .pad-label {
    color: var(--field-error-fg);
  }
  :host([disabled]) :is(.pad-label, .display, .keys) {
    opacity: var(--vu-opacity-disabled-control);
  }

  .display {
    display: flex;
    align-items: center;
    justify-content: center;
    min-block-size: calc(var(--_display-font-size) * 1.25);
  }

  .dots {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: var(--vu-space-3);
    direction: ltr;
  }
  .dot {
    box-sizing: border-box;
    inline-size: var(--_dot-size);
    block-size: var(--_dot-size);
    border: var(--vu-border-width-emphasis) solid var(--vu-color-control-border);
    border-radius: var(--vu-radius-full);
    transition:
      background-color var(--vu-duration-fast) var(--vu-ease-out-cubic),
      border-color var(--vu-duration-fast) var(--vu-ease-out-cubic);
  }
  .dot.filled {
    background: var(--vu-color-foreground);
    border-color: var(--vu-color-foreground);
  }
  /* A refused PIN stays for a moment, in red, before the dots empty. */
  .dot.refused {
    background: var(--vu-color-danger);
    border-color: var(--vu-color-danger);
  }

  .amount {
    align-items: baseline;
    gap: var(--vu-space-1);
    /* Long amounts wrap instead of running out of the pad. */
    flex-wrap: wrap;
    font-size: var(--_display-font-size);
    font-weight: var(--vu-font-weight-semibold);
    font-variant-numeric: tabular-nums;
    line-height: 1.25;
  }
  .amount-value {
    direction: ltr;
    unicode-bidi: isolate;
    overflow-wrap: anywhere;
  }
  .amount-value .last {
    display: inline-block;
  }
  .amount.empty .amount-value {
    color: var(--vu-color-muted);
  }

  /* Keypads keep their order in right-to-left pages, like phones and card terminals. */
  .keys {
    display: grid;
    grid-template-columns: repeat(3, minmax(var(--vu-target-min), 1fr));
    grid-auto-rows: var(--number-pad-key-size);
    gap: var(--number-pad-gap);
    direction: ltr;
  }

  .key {
    display: grid;
    place-items: center;
    box-sizing: border-box;
    min-inline-size: 0;
    margin: 0;
    padding: 0;
    border: 0;
    border-radius: var(--number-pad-key-radius);
    background: var(--vu-color-fill);
    color: inherit;
    font: inherit;
    font-size: var(--_key-font-size);
    font-variant-numeric: tabular-nums;
    line-height: 1;
    cursor: pointer;
    user-select: none;
    -webkit-touch-callout: none;
    /* Fast repeated taps must not zoom the page. */
    touch-action: manipulation;
    transition:
      background-color var(--vu-duration-fast) var(--vu-ease-out-cubic),
      var(--press-transition);
  }
  .key.plain {
    background: transparent;
  }
  @media (hover: hover) {
    :host(:not([disabled]):not([readonly])) .key:hover {
      background: color-mix(in oklab, var(--vu-color-foreground) 14%, transparent);
    }
  }
  :host(:not([disabled]):not([readonly])) .key:active {
    background: color-mix(in oklab, var(--vu-color-foreground) 22%, transparent);
  }
  ${pressFeedback(".key", {
    transition: false,
    inert: ":host([disabled]) .key, :host([readonly]) .key",
  })}
  .key:focus-visible {
    outline: none;
    box-shadow: var(--vu-focus-ring);
  }
  .key:disabled {
    cursor: var(--vu-cursor-disabled, not-allowed);
  }

  .extra {
    display: grid;
    place-items: center;
    direction: inherit;
  }

  .field > .field-hint,
  :host(:dir(rtl)) .field > .field-hint,
  .field > .field-error-message {
    text-align: center;
  }
  .field-error-line {
    justify-content: center;
  }

  .visually-hidden {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    margin: -1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }

  ${forcedColorsFocusRing(".key:focus-visible")}

  @media (prefers-reduced-motion: reduce) {
    .key,
    .dot {
      transition-duration: var(--vu-duration-instant);
    }
  }

  @media (forced-colors: active) {
    .key {
      border: var(--vu-border-width) solid ButtonText;
    }
    .dot:is(.filled, .refused) {
      forced-color-adjust: none;
      background: CanvasText;
      border-color: CanvasText;
    }
  }
`;
