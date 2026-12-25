import { css } from "lit";
import { controlSizeMetricsTokens } from "../styles/control-size-metrics.css.js";
import { fieldShell, fieldShellTokens } from "../styles/field-shell.css.js";
import { fieldChromeVariantStyles } from "./field-chrome.style.js";
import { fieldValidationStyles } from "./field-validation.style.js";

/**
 * Layout of a single-line text field built on `fieldShell`: label, one shell row with an `input`,
 * then hint and errors. Markup contract: `.field > .field-label + .container(> input) + hint/error`.
 */
export const textFieldLayoutStyles = css`
  ${fieldValidationStyles}
  ${fieldChromeVariantStyles}
  ${controlSizeMetricsTokens}
  ${fieldShellTokens}

  :host {
    display: inline-block;
    box-sizing: border-box;
    max-inline-size: 100%;
    font-family: var(--vu-font-sans);
    -webkit-tap-highlight-color: transparent;
  }

  :host([hidden]) {
    display: none !important;
  }

  :host([block]) {
    display: block;
    inline-size: 100%;
  }

  .field {
    display: flex;
    flex-direction: column;
    align-items: stretch;
    gap: var(--vu-csm-field-gap);
    font-size: var(--vu-csm-field-font-size);
    line-height: var(--vu-line-height-snug);
  }

  .field-label {
    color: var(--vu-color-foreground);
    font-weight: var(--vu-font-weight-normal);
    cursor: default;
  }
  .field-label[aria-hidden="true"] {
    display: none;
  }
  :host([validationactive][showerrors]:is(:invalid, [invalid])) .field-label {
    color: var(--field-error-fg);
  }
  :host([disabled]) .field-label {
    opacity: var(--vu-opacity-disabled-control);
  }

  ${fieldShell(".container")}

  .container {
    position: relative;
    display: flex;
    inline-size: 100%;
    padding-inline: var(--field-shell-px);
    cursor: text;
  }

  :host([disabled]) .container {
    cursor: var(--vu-cursor-disabled, not-allowed);
  }

  .container > input {
    flex: 1 1 auto;
    min-inline-size: 0;
    margin: 0;
    padding: 0;
    border: 0;
    outline: none;
    background: transparent;
    color: inherit;
    font: inherit;
    line-height: var(--vu-line-height-snug);
    /* These fields hold machine-readable text (codes, numbers): left-to-right in every page. */
    direction: ltr;
    text-align: left;
  }
  :host(:dir(rtl)) .container > input {
    text-align: right;
  }

  .container > input::placeholder {
    color: var(--vu-color-field-placeholder);
  }

  :host([disabled]) .container > * {
    pointer-events: none;
  }
`;
