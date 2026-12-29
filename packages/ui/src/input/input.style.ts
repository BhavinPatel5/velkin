import { css } from "lit";
import { fieldChromeVariantStyles } from "../internals/form/field-chrome.style.js";
import { fieldValidationStyles } from "../internals/form/field-validation.style.js";
import { successLineStyles } from "../internals/form/success-line.js";
import { fieldToneSoftHost } from "../internals/styles/field-tone-soft.css.js";
import { controlSizeMetricsTokens } from "../internals/styles/control-size-metrics.css.js";
import { fieldShell, fieldShellTokens } from "../internals/styles/field-shell.css.js";
import { iconButton, iconButtonTokens } from "../internals/styles/icon-button.css.js";
import { partPresence, partPresenceTokens } from "../internals/styles/part-presence.css.js";

/** Role E field chrome aligned with `vu-counter` / `vu-combobox` (shared `fieldShell`). */
export const inputStyles = css`
  ${fieldValidationStyles}
  ${fieldChromeVariantStyles}
  ${fieldToneSoftHost}
  ${controlSizeMetricsTokens}
  ${fieldShellTokens}
  ${successLineStyles}
  ${iconButtonTokens}
  ${partPresenceTokens}

  :host {
    display: inline-block;
    box-sizing: border-box;
    font-family: var(--vu-font-sans);
    line-height: var(--vu-line-height-none);
    -webkit-tap-highlight-color: transparent;

    --inp-soft: var(--fc-soft);
    --inp-soft-fg: var(--fc-soft-fg);
    --inp-soft-hover: var(--fc-soft-hover);

    --inp-py: var(--vu-csm-field-py);
    --inp-px: var(--vu-csm-field-px);
    --inp-min-block-size: var(--vu-csm-field-min-block-size);
    --inp-font-size: var(--vu-csm-field-font-size);
    --inp-icon-size: var(--vu-csm-field-icon-size);
    --inp-field-gap: var(--vu-space-1);

    --inp-bg: var(--fc-bg);
    --inp-fg: var(--fc-fg);
    --inp-radius: var(--fc-radius);
    --inp-muted: var(--vu-color-muted);
    --inp-placeholder: var(--vu-color-field-placeholder);
    --inp-accent: var(--vu-color-accent-text);

    /* Role E shell (fieldShell) + inline icon actions (iconButton). */
    --field-shell-bg: var(--inp-bg);
    --field-shell-fg: var(--inp-fg);
    --field-shell-radius: var(--inp-radius);
    --field-shell-block-size: var(--inp-min-block-size);
    --field-shell-px: var(--inp-px);
    --field-shell-gap: var(--vu-csm-field-gap);
    --field-shell-icon-size: var(--inp-icon-size);
    --icon-button-icon-size: var(--inp-icon-size);
    --icon-button-fg: var(--inp-muted);
  }

  :host([block]) {
    display: block;
    inline-size: 100%;
  }

  .input-field {
    display: flex;
    flex-direction: column;
    align-items: stretch;
    gap: var(--inp-field-gap);
    font-size: var(--inp-font-size);
    line-height: var(--vu-line-height-snug);
    inline-size: 100%;
  }

  .input-label {
    display: block;
    color: var(--vu-color-foreground);
    font-weight: var(--vu-font-weight-medium);
    font-size: inherit;
    cursor: default;
  }

  .input-label[aria-hidden="true"] {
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

  /* The row fills the host: an auto-width host shrink-wraps the field's natural width, and a width
     set on the host (or 'block') sizes the field too. */
  .input-control-row {
    display: flex;
    align-items: stretch;
    inline-size: 100%;
    max-inline-size: 100%;
  }

  .container {
    flex: 1 1 auto;
    inline-size: 100%;
  }

  .input-affix {
    flex: 0 0 auto;
    display: inline-flex;
    align-items: center;
    color: var(--inp-muted);
    font-size: var(--inp-font-size);
    user-select: none;
  }

  .input-affix[hidden] {
    display: none;
  }

  /* A search field starts with a magnifier unless the slot replaces it. */
  :host(:not([type="search"])):not(:has([slot="start"])) [part="start"] {
    display: none;
  }
  :host([data-vu-slots]:not([data-vu-slots~="start"]):not([type="search"])) [part="start"] {
    display: none;
  }

  :host:not(:has([slot="end"])) [part="end"],
  :host([data-vu-slots]:not([data-vu-slots~="end"])) [part="end"] {
    display: none;
  }

  .input-affix[interactive] {
    cursor: pointer;
    color: var(--inp-fg);
  }

  @media (hover: hover) {
    .input-affix[interactive]:hover {
      color: var(--inp-accent);
    }
  }

  ${fieldShell(".container", {
    affordances: '.number-stepper, [part="clear-button"]',
  })}

  /* The ✕ fades/grows in with the first character and out when cleared; siblings glide. */
  ${partPresence('[part="clear-button"]', { axis: "inline" })}

  /* The clear button is a small filled disc. */
  [part="clear-button"] vu-icon[part][part],
  [part="clear-button"][part][part] vu-icon {
    box-sizing: border-box;
    inline-size: var(--vu-space-5);
    block-size: var(--vu-space-5);
    padding: var(--vu-space-0-75);
    border-radius: var(--vu-radius-full);
    background: var(--vu-color-default);
    color: var(--vu-color-muted);
  }
  [part="clear-button"][part][part] {
    background: transparent;
  }
  @media (hover: hover) {
    [part="clear-button"][part][part]:hover vu-icon {
      background: var(--vu-color-default-strong-hover);
    }
  }

  .container {
    position: relative;
    display: flex;
    padding-inline: var(--field-shell-px);
    inline-size: 100%;
    cursor: text;
  }

  :host([loading]) .container {
    cursor: wait;
  }

  :host([disabled]) .container {
    cursor: var(--vu-cursor-disabled, not-allowed);
  }

  /* Disabled lives on the interactive parts, never the host (rule 20). */
  :host([disabled]) :is(input, textarea, button, .input-affix) {
    pointer-events: none;
  }

  /* Multi-line opts out of the fixed height; rows set the floor. */
  :host([type="textarea"]) {
    --field-shell-block-size: auto;
    --field-shell-min-block-size: var(--inp-min-block-size);
  }

  :host([type="textarea"]) .container {
    align-items: stretch;
    padding-block: var(--inp-py);
  }

  input,
  textarea {
    flex: 1 1 auto;
    min-inline-size: 0;
    margin: 0;
    padding: 0;
    border: 0;
    outline: none;
    background: transparent;
    color: inherit;
    font: inherit;
    /* Snug matches combobox field chrome so same-size Role E controls share one height. */
    line-height: var(--vu-line-height-snug);
  }

  textarea {
    line-height: var(--vu-line-height-normal);
    resize: vertical;
    /* The rows attribute sets the height; the floor keeps one line when it is dragged smaller. */
    min-block-size: 1lh;
  }

  textarea[readonly] {
    resize: none;
  }

  input::placeholder,
  textarea::placeholder {
    color: var(--inp-placeholder);
  }

  textarea[resize="none"] {
    resize: none;
  }

  textarea[resize="both"] {
    resize: both;
  }

  input[type="number"] {
    appearance: textfield;
    -moz-appearance: textfield;
  }

  input[type="number"]::-webkit-inner-spin-button,
  input[type="number"]::-webkit-outer-spin-button {
    -webkit-appearance: none;
    margin: 0;
  }

  /*
   * Native affordance resets — component owns clear, password toggle, steppers,
   * file label, and trailing actions. See input.ts _opensNativePicker.
   */

  /* search + text-like: legacy Edge clear vs clearable prop. */
  input::-ms-clear {
    display: none;
    inline-size: 0;
    block-size: 0;
  }

  input[type="search"] {
    appearance: none;
    -webkit-appearance: none;
  }

  input[type="search"]::-webkit-search-decoration,
  input[type="search"]::-webkit-search-cancel-button,
  input[type="search"]::-webkit-search-results-button,
  input[type="search"]::-webkit-search-results-decoration {
    -webkit-appearance: none;
    appearance: none;
    display: none;
  }

  /* password: legacy Edge reveal vs showPasswordToggle prop. */
  input[type="password"]::-ms-reveal {
    display: none;
  }

  /* date/time: picker icon vs trailing actions, end slot, clearable. */
  input[type="date"]::-webkit-calendar-picker-indicator,
  input[type="time"]::-webkit-calendar-picker-indicator,
  input[type="datetime-local"]::-webkit-calendar-picker-indicator,
  input[type="month"]::-webkit-calendar-picker-indicator,
  input[type="week"]::-webkit-calendar-picker-indicator {
    display: none;
    -webkit-appearance: none;
  }

  /* color: native swatch vs field chrome (rare type=color usage). */
  input[type="color"] {
    appearance: none;
    -webkit-appearance: none;
    padding: 0;
    block-size: var(--inp-min-block-size);
    min-inline-size: 3rem;
    cursor: pointer;
  }

  input[type="color"]::-webkit-color-swatch-wrapper {
    padding: 0;
  }

  input[type="color"]::-webkit-color-swatch {
    border: 0;
    border-radius: var(--inp-radius);
  }

  input[type="color"]::-moz-color-swatch {
    border: 0;
    border-radius: var(--inp-radius);
  }

  /* file: hide native button chrome; overlay input + file-label own UX. */
  input[type="file"]::-webkit-file-upload-button {
    -webkit-appearance: none;
    appearance: none;
    visibility: hidden;
  }

  input[type="file"]::file-selector-button {
    display: none;
  }

  input[type="file"] {
    position: absolute;
    inset: 0;
    opacity: 0;
    cursor: pointer;
  }

  .file-label {
    flex: 1 1 auto;
    min-inline-size: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    color: var(--inp-accent);
    font-size: var(--inp-font-size);
  }

  .file-label:empty::before {
    content: "Choose file";
    color: var(--inp-placeholder);
  }

  .file-info {
    display: flex;
    justify-content: flex-end;
    gap: var(--vu-space-1);
    font-size: var(--vu-font-size-xs);
    color: var(--inp-muted);
  }

  .input-actions {
    display: inline-flex;
    align-items: center;
    gap: var(--vu-space-1);
    flex: 0 0 auto;
  }

  /* Clear, password toggle and number steppers: 24px round icon buttons (WCAG 2.5.8). */
  ${iconButton(".input-action, .number-stepper button")}

  /* The shell ring marks the field; an icon action's own ring marks the action. */
  .container:has(.input-action:focus-visible) {
    --field-shell-focus-ring: none;
  }

  /* Borderless steppers that fit inside the field height (same look as vu-counter's). */
  .number-stepper {
    display: inline-flex;
    align-items: center;
    gap: var(--vu-space-half);
    flex: none;
  }

  .number-stepper button {
    --icon-button-fg: var(--inp-fg);
  }

  /* Activity indicator (vu-spinner ticks), system gray, at the trailing-icon size. */
  .loading-indicator {
    --spinner-size: var(--inp-icon-size);
    flex: none;
  }

  /* Accepted: a green edge and a line that says so, never the colour alone. */
  :host([status="success"]) .container {
    --field-shell-edge: var(--vu-color-success);
  }

  @media (prefers-contrast: more) {
    .container {
      --field-shell-border-width: var(--vu-border-width-emphasis);
    }
  }
`;
