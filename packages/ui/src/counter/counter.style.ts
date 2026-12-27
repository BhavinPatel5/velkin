import { css } from "lit";
import { fieldChromeVariantStyles } from "../internals/form/field-chrome.style.js";
import { fieldValidationStyles } from "../internals/form/field-validation.style.js";
import { fieldToneSoftHost } from "../internals/styles/field-tone-soft.css.js";
import { controlSizeMetricsTokens } from "../internals/styles/control-size-metrics.css.js";
import { fieldShell, fieldShellTokens } from "../internals/styles/field-shell.css.js";
import { digitStyles } from "../internals/styles/rolling-digits.css.js";
import { directionHost } from "../internals/styles/direction.css.js";

export const counterStyles = css`
  ${fieldValidationStyles}
  ${fieldChromeVariantStyles}
  ${fieldToneSoftHost}
  ${controlSizeMetricsTokens}
  ${fieldShellTokens}
  ${directionHost}
  ${digitStyles}

  :host {
    display: inline-block;
    box-sizing: border-box;
    font-family: var(--vu-font-sans);
    line-height: var(--vu-line-height-none);
    -webkit-tap-highlight-color: transparent;

    --ctr-soft: var(--fc-soft);
    --ctr-soft-fg: var(--fc-soft-fg);
    --ctr-soft-hover: var(--fc-soft-hover);

    --ctr-btn-px: var(--vu-csm-field-btn-px);
    --ctr-min-block-size: var(--vu-csm-field-min-block-size);
    --ctr-font-size: var(--vu-csm-field-font-size);
    --ctr-icon-size: var(--vu-csm-field-icon-size);
    /* Value column: wide enough for ~3 tabular digits at every size. */
    --ctr-input-width: var(--vu-space-12);

    --ctr-bg: var(--fc-bg);
    --ctr-fg: var(--fc-fg);
    --ctr-radius: var(--fc-radius);
    --ctr-btn-icon: var(--vu-color-foreground);
    --ctr-btn-hover-bg: var(--surface-tone-hover);
    /* Press reads stronger than hover (rule 71). */
    --ctr-btn-active-bg: var(--surface-tone-active);
    --ctr-field-gap: var(--vu-csm-field-gap);

    /* One Role E shell (fieldShell): height is authoritative, ring on the shell. */
    --field-shell-bg: var(--ctr-bg);
    --field-shell-fg: var(--ctr-fg);
    --field-shell-radius: var(--ctr-radius);
    --field-shell-block-size: var(--ctr-min-block-size);
    --field-shell-gap: 0;
    --field-shell-icon-size: var(--ctr-icon-size);
  }

  :host([block]) {
    display: block;
    inline-size: 100%;
  }

  :host([size="sm"]) {
    --ctr-input-width: var(--vu-space-10);
  }

  :host([size="lg"]) {
    --ctr-input-width: calc(var(--vu-spacing) * 14);
  }

  .counter-field {
    display: flex;
    flex-direction: column;
    align-items: stretch;
    gap: var(--ctr-field-gap);
    font-size: var(--ctr-font-size);
    line-height: var(--vu-line-height-snug);
  }

  .counter-label {
    display: block;
    color: var(--vu-color-foreground);
    font-weight: var(--vu-font-weight-normal);
    font-size: inherit;
    cursor: default;
  }

  .counter-label[aria-hidden="true"] {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    padding: 0;
    margin: -1px;
    overflow: hidden;
    clip: rect(0, 0, 0, 0);
    white-space: nowrap;
    border: 0;
  }

  .counter-control-row {
    display: inline-flex;
    align-items: stretch;
    inline-size: fit-content;
    max-inline-size: 100%;
  }

  :host([block]) .counter-control-row {
    display: flex;
    inline-size: 100%;
  }

  :host([block]) .container {
    flex: 1 1 auto;
    inline-size: 100%;
  }

  :host([block]) input {
    flex: 1 1 auto;
    max-inline-size: none;
  }

  .counter-affix {
    flex: 0 0 auto;
    display: inline-flex;
    align-items: center;
    padding-inline: var(--ctr-btn-px);
    color: var(--vu-color-muted);
    font-size: var(--ctr-font-size);
    font-weight: var(--vu-font-weight-normal);
    user-select: none;
  }

  .counter-affix[hidden] {
    display: none;
  }

  :host:not(:has([slot="start"])) [part="start"] {
    display: none;
  }
  :host([data-vu-slots]:not([data-vu-slots~="start"])) [part="start"] {
    display: none;
  }

  :host:not(:has([slot="end"])) [part="end"],
  :host([data-vu-slots]:not([data-vu-slots~="end"])) [part="end"] {
    display: none;
  }

  /* Steppers are hidden while read-only (rule 20: drop interactive affordances). */
  ${fieldShell(".container", { affordances: "button" })}

  /* No overflow clip: the outer shell ring must stay visible; end buttons round their own
     outer corners to match the shell instead. */
  .container {
    display: inline-flex;
    align-items: stretch;
    inline-size: fit-content;
    padding-inline: 0;
  }

  vu-icon {
    display: inline-block;
    inline-size: 1em;
    block-size: 1em;
    font-size: var(--ctr-icon-size);
    color: currentColor;
  }

  button {
    flex: 0 0 auto;
    box-sizing: border-box;
    margin: 0;
    block-size: 100%;
    padding-block: 0;
    padding-inline: var(--ctr-btn-px);
    min-inline-size: var(--ctr-min-block-size);
    border: 0;
    border-radius: 0;
    background: transparent;
    color: var(--ctr-btn-icon);
    font: inherit;
    font-size: var(--ctr-font-size);
    line-height: var(--vu-line-height-none);
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    transition:
      background-color var(--vu-duration-normal) var(--vu-ease-out-cubic),
      color var(--vu-duration-normal) var(--vu-ease-out-cubic);
  }

  /* Inner radius = shell radius minus its border, so fills hug the rounded edge. */
  :host(:not(:has([slot="start"]))) [part~="button--decrease"],
  :host([data-vu-slots]:not([data-vu-slots~="start"])) [part~="button--decrease"] {
    border-start-start-radius: calc(var(--field-shell-radius) - var(--field-shell-border-width));
    border-end-start-radius: calc(var(--field-shell-radius) - var(--field-shell-border-width));
  }

  :host(:not(:has([slot="end"]))) [part~="button--increase"],
  :host([data-vu-slots]:not([data-vu-slots~="end"])) [part~="button--increase"] {
    border-start-end-radius: calc(var(--field-shell-radius) - var(--field-shell-border-width));
    border-end-end-radius: calc(var(--field-shell-radius) - var(--field-shell-border-width));
  }

  @media (hover: hover) {
    button:not(:disabled):hover {
      background: var(--ctr-btn-hover-bg);
    }
  }

  button:not(:disabled):active {
    background: var(--ctr-btn-active-bg);
  }

  /* Steppers are tabindex=-1; keyboard focus lives on the input and the shell owns the ring. */
  button:focus-visible {
    outline: none;
  }

  button:disabled {
    opacity: var(--vu-opacity-disabled-control);
    cursor: var(--vu-cursor-disabled, not-allowed);
    color: var(--vu-color-muted);
  }

  /* The shell already dims — avoid stacking with button:disabled opacity. */
  :host([disabled]) button:disabled {
    opacity: 1;
  }

  /* Disabled lives on the interactive parts, never the host (rule 20). */
  :host([disabled]) :is(button, input) {
    pointer-events: none;
  }

  input {
    flex: 1 1 auto;
    box-sizing: border-box;
    inline-size: var(--ctr-input-width);
    min-inline-size: var(--ctr-input-width);
    max-inline-size: var(--ctr-input-width);
    block-size: 100%;
    margin: 0;
    padding-block: 0;
    padding-inline: var(--vu-space-1);
    border: 0;
    outline: none;
    background: transparent;
    color: inherit;
    font: inherit;
    font-size: var(--ctr-font-size);
    font-weight: var(--vu-font-weight-medium);
    font-variant-numeric: tabular-nums;
    text-align: center;
    line-height: var(--vu-line-height-none);
  }

  input:focus-visible {
    outline: none;
  }

  /* An input cannot roll its own digits: this lies over it for as long as they move. */
  .container {
    position: relative;
  }
  .roll {
    position: absolute;
    display: flex;
    align-items: center;
    justify-content: center;
    overflow: clip;
    font-weight: var(--vu-font-weight-medium);
    font-variant-numeric: tabular-nums;
    line-height: var(--vu-line-height-snug);
    white-space: pre;
    /* As the digits: left to right in every page direction. */
    direction: ltr;
    pointer-events: none;
  }

  input[type="number"] {
    appearance: textfield;
    -moz-appearance: textfield;
  }

  input[type="number"]::-webkit-outer-spin-button,
  input[type="number"]::-webkit-inner-spin-button {
    -webkit-appearance: none;
    margin: 0;
  }

  input:disabled {
    cursor: var(--vu-cursor-disabled, not-allowed);
  }

  @media (prefers-reduced-motion: reduce) {
    button {
      transition-duration: var(--vu-duration-instant);
    }
  }

  @media (prefers-contrast: more) {
    .container {
      --field-shell-border-width: var(--vu-border-width-emphasis);
    }
  }

  @media (forced-colors: active) {
    button:not(:disabled):hover {
      outline: var(--vu-border-width) solid ButtonText;
      outline-offset: calc(-1 * var(--vu-border-width-emphasis));
    }
  }

  /* ── stepper anatomy ────────────────────────────────────────────────────────────
     "a two-segment control … that sits next to a field that displays its current value,
     because the stepper itself doesn't display a value". The shared shell stays (states, height)
     but paints nothing; the value field draws its own frame and the − / + pair is one gray
     two-segment control after it. DOM order is unchanged (buttons are not tab stops). */
  .container {
    --field-shell-bg: transparent;
    --field-shell-border-color: transparent;
    --field-shell-border-color-hover: transparent;
    --field-shell-border-color-focus: transparent;
    --field-shell-invalid-border-color: transparent;
    --field-shell-readonly-bg: transparent;
    --field-shell-focus-ring: none;
    gap: var(--vu-space-2);
  }

  [part="start"] {
    order: -2;
  }
  input {
    order: -1;
    border: var(--vu-border-width) solid var(--vu-color-field-border);
    border-radius: var(--ctr-radius);
    background: var(--ctr-bg);
    color: var(--ctr-fg);
    transition:
      border-color var(--vu-duration-normal) var(--vu-ease-out-cubic),
      box-shadow var(--vu-duration-normal) var(--vu-ease-out-cubic);
  }
  [part~="button--decrease"] {
    order: 1;
  }
  [part~="button--increase"] {
    order: 2;
  }
  [part="end"] {
    order: 3;
  }

  @media (hover: hover) {
    input:hover:not(:disabled) {
      border-color: var(--vu-color-field-border-hover);
    }
  }
  input:focus-visible {
    border-color: var(--vu-color-field-border-focus);
    box-shadow: var(--vu-focus-ring);
  }
  :host([validationactive][showerrors]:is(:invalid, [invalid])) input {
    border-color: var(--vu-color-danger);
  }
  /* Read-only: a filled well with a solid edge, as every field. */
  :host([readonly]) input {
    background: var(--vu-color-fill-secondary);
  }

  /* The two segments: one gray capsule-cornered control with a hairline between. */
  button {
    min-inline-size: calc(var(--ctr-min-block-size) * 1.35);
    background: var(--vu-color-fill-secondary);
  }
  /* The stepper fill is stronger in dark mode (tertiary fill 12% / 24%): one step up there,
     so the pill does not sink into a black page. */
  @supports (color: light-dark(red, red)) {
    button {
      background: light-dark(var(--vu-color-fill-secondary), var(--vu-color-fill));
    }
  }
  [part~="button--decrease"] {
    border-start-start-radius: var(--ctr-radius);
    border-end-start-radius: var(--ctr-radius);
    border-start-end-radius: 0;
    border-end-end-radius: 0;
  }
  [part~="button--increase"] {
    border-start-start-radius: 0;
    border-end-start-radius: 0;
    border-start-end-radius: var(--ctr-radius);
    border-end-end-radius: var(--ctr-radius);
    /* Hairline on the inline-start (inner) edge: --vu-dir flips the x offset in RTL. */
    box-shadow: inset calc(var(--vu-border-width) * var(--vu-dir, 1)) 0 0 var(--vu-color-separator);
    margin-inline-start: calc(-1 * var(--vu-space-2));
  }
  @media (hover: hover) {
    button:not(:disabled):hover {
      background: var(--vu-color-fill);
    }
  }
  button:not(:disabled):active {
    background: color-mix(in oklab, var(--vu-color-foreground) 18%, transparent);
  }
  :host([readonly]) button {
    display: none;
  }
`;
