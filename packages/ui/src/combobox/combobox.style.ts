import { css } from "lit";
import { fieldChromeVariantStyles } from "../internals/form/field-chrome.style.js";
import { fieldValidationStyles } from "../internals/form/field-validation.style.js";
import { fieldToneSoftHost } from "../internals/styles/field-tone-soft.css.js";
import { overlaySurfaceGuard } from "../internals/styles/overlay-surface-guard.css.js";
import {
  menuOverlayCohesionHost,
  menuOverlayCohesionSize,
} from "../internals/styles/menu-overlay-cohesion.css.js";
import {
  menuPanelInnerClip,
  menuPanelItemCorners,
  menuPanelRadiusTokens,
} from "../internals/styles/menu-panel-radius.css.js";
import { controlSizeMetricsTokens } from "../internals/styles/control-size-metrics.css.js";
import { fieldShell, fieldShellTokens } from "../internals/styles/field-shell.css.js";
import { glidingHighlight } from "../internals/styles/gliding-highlight.css.js";
import { iconButton, iconButtonTokens } from "../internals/styles/icon-button.css.js";
import { loaderTokens, spinnerArc } from "../internals/styles/loader.css.js";
import { overlaySurface, overlaySurfaceTokens } from "../internals/styles/overlay-surface.css.js";
import { rowStates, rowStateTokens } from "../internals/styles/row-states.css.js";
import { forcedColorsFocusRing, forcedColorsIcon } from "../internals/styles/forced-colors.css.js";
import { directionHost } from "../internals/styles/direction.css.js";

export const comboboxStyles = css`
  ${overlaySurfaceGuard}
  ${fieldValidationStyles}
  ${fieldChromeVariantStyles}
  ${fieldToneSoftHost}
  ${controlSizeMetricsTokens}
  ${directionHost}
  ${fieldShellTokens}
  ${iconButtonTokens}
  ${loaderTokens}
  ${overlaySurfaceTokens}
  ${rowStateTokens}

  :host {
    display: inline-block;
    box-sizing: border-box;
    font-family: var(--vu-font-sans);
    line-height: var(--vu-line-height-none);
    -webkit-tap-highlight-color: transparent;

    --cbx-soft: var(--fc-soft);
    --cbx-soft-fg: var(--fc-soft-fg);
    --cbx-soft-hover: var(--fc-soft-hover);

    --cbx-px: var(--vu-csm-field-px);
    --cbx-min-block-size: var(--vu-csm-field-min-block-size);
    --cbx-font-size: var(--vu-csm-field-font-size);
    --cbx-icon-size: var(--vu-csm-field-icon-size);
    --cbx-field-gap: var(--vu-space-1);
    --cbx-gap: var(--vu-csm-field-gap);
    --cbx-input-min-inline: 5.5rem;
    --cbx-panel-max-height: calc(var(--vu-spacing) * 50);
    --cbx-panel-max-inline-size: calc(var(--vu-spacing) * 80);

    ${menuOverlayCohesionHost}
    --cbx-dropdown-pad: var(--menu-overlay-pad);
    --menu-panel-radius: var(--menu-overlay-radius);
    --menu-panel-pad: var(--cbx-dropdown-pad);
    ${menuPanelRadiusTokens}

    --cbx-bg: var(--fc-bg);
    --cbx-fg: var(--fc-fg);
    --cbx-radius: var(--fc-radius);
    --cbx-muted: var(--vu-color-muted);
    --cbx-placeholder: var(--vu-color-field-placeholder);
    --cbx-accent: var(--vu-color-accent);

    /* Role E shell + inline icon actions. */
    --field-shell-bg: var(--cbx-bg);
    --field-shell-fg: var(--cbx-fg);
    --field-shell-radius: var(--cbx-radius);
    --field-shell-block-size: var(--cbx-min-block-size);
    --field-shell-px: var(--cbx-px);
    --field-shell-gap: var(--cbx-gap);
    --field-shell-icon-size: var(--cbx-icon-size);
    --icon-button-icon-size: var(--cbx-icon-size);
    --icon-button-fg: var(--cbx-muted);

    /* Role C′ listbox (overlaySurface aliased to menu cohesion, rule 61). */
    --overlay-surface-bg: var(--menu-overlay-bg);
    --overlay-surface-fg: var(--menu-overlay-fg);
    --overlay-surface-border: var(--menu-overlay-border);
    --overlay-surface-shadow: var(--menu-overlay-shadow);
    --overlay-surface-radius: var(--menu-overlay-radius);
    --overlay-surface-pad: var(--cbx-dropdown-pad);
    --overlay-surface-backdrop-filter: var(--menu-overlay-backdrop-filter);

    /* Shared listbox row recipe: hover = overlay hover, selected = a check, no tint. */
    --row-hover-bg: var(--menu-overlay-hover);
    --row-selected-bg: transparent;
    --row-selected-fg: var(--menu-overlay-fg);
    --row-selected-hover-bg: var(--menu-overlay-hover);
  }

  :host([block]) {
    display: block;
    inline-size: 100%;
  }

  ${menuOverlayCohesionSize}

  .combobox-field {
    display: flex;
    flex-direction: column;
    align-items: stretch;
    gap: var(--cbx-field-gap);
    font-size: var(--cbx-font-size);
    line-height: var(--vu-line-height-snug);
    inline-size: 100%;
  }

  .combobox-label {
    display: block;
    color: var(--vu-color-foreground);
    font-weight: var(--vu-font-weight-medium);
    font-size: inherit;
    cursor: default;
  }

  .combobox-label[aria-hidden="true"] {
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

  .combobox-control-row {
    display: inline-flex;
    align-items: stretch;
    inline-size: fit-content;
    max-inline-size: 100%;
  }

  :host([block]) .combobox-control-row {
    display: flex;
    inline-size: 100%;
  }

  :host([block]) .container {
    flex: 1 1 auto;
    inline-size: 100%;
  }

  .combobox-affix {
    flex: 0 0 auto;
    display: inline-flex;
    align-items: center;
    color: var(--vu-color-muted);
    font-size: var(--cbx-font-size);
    font-weight: var(--vu-font-weight-normal);
    user-select: none;
  }

  .combobox-affix[hidden] {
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

  /* Read-only drops the chevron, clear, add and chip-remove affordances (rule 20). */
  /* The shell draws the ring, also when the field itself has the focus. */
  .container:focus-visible {
    outline: none;
  }

  ${fieldShell(".container", {
    affordances: ".dropdown-button, .clear-button, .new-option-btn, .remove-chip",
  })}

  .container {
    position: relative;
    display: flex;
    padding-inline: var(--field-shell-px);
    inline-size: fit-content;
    max-inline-size: 100%;
    min-inline-size: 0;
    cursor: pointer;
  }

  /* Multi-select chips may wrap: the field grows from its one-line height, never shrinks. */
  :host([multiple]) {
    --field-shell-block-size: auto;
    --field-shell-min-block-size: var(--cbx-min-block-size);
  }

  :host([multiple]) .container {
    padding-block: var(--vu-space-1);
  }

  /* Open reuses the focus model (same edge + ring), never a second "active" look. */
  .container[open] {
    --field-shell-edge: var(--field-shell-border-color-focus);
    box-shadow: var(--field-shell-focus-ring);
  }

  :host([validationactive][showerrors]:is(:invalid, [invalid])) .container[open] {
    --field-shell-edge: var(--field-shell-invalid-border-color);
  }

  /* An inline icon action owns its own ring while it has keyboard focus. */
  .container:has(:is(.clear-button, .new-option-btn, .remove-chip):focus-visible) {
    --field-shell-focus-ring: none;
  }

  :host([readonly]) .container {
    cursor: text;
  }

  :host([disabled]) .container {
    cursor: var(--vu-cursor-disabled, not-allowed);
  }

  /* Ghost: no box until hover or focus. The text takes the size of the sentence or row around it;
     the size prop still sets the height and the menu. */
  :host([variant="ghost"]) {
    vertical-align: baseline;
    --cbx-font-size: 1em;
    --cbx-icon-size: 1em;
    --cbx-bg: transparent;
    --cbx-px: var(--vu-space-1-5);
    --cbx-gap: var(--vu-space-half);
    --cbx-min-block-size: calc(var(--vu-spacing) * 7);
    --cbx-placeholder: var(--vu-color-muted);
    --field-shell-border-color: transparent;
    --field-shell-border-color-hover: transparent;
    --field-shell-border-color-focus: transparent;
    --field-shell-readonly-bg: transparent;
  }

  :host([variant="ghost"][size="sm"]) {
    --cbx-min-block-size: calc(var(--vu-spacing) * 6);
  }

  :host([variant="ghost"][size="lg"]) {
    --cbx-min-block-size: calc(var(--vu-spacing) * 8);
  }

  :host([variant="ghost"]) .dropdown-button {
    --icon-button-fg: var(--cbx-muted);
  }

  @media (hover: hover) {
    :host([variant="ghost"]:not([disabled]):not([readonly])) .container:hover {
      --field-shell-bg: var(--vu-color-fill);
    }
  }

  :host([variant="ghost"]) .container[open] {
    --field-shell-bg: var(--vu-color-fill);
  }

  @media (prefers-contrast: more) {
    :host([variant="ghost"]) {
      --field-shell-border-color: var(--vu-color-control-border);
      --field-shell-border-color-hover: var(--vu-color-control-border);
      --field-shell-border-color-focus: var(--vu-color-focus);
    }
  }

  /* Disabled lives on the interactive parts, never the host (rule 20). */
  :host([disabled]) .container > *,
  :host([disabled]) .container {
    pointer-events: none;
  }

  vu-icon {
    display: inline-block;
    inline-size: 1em;
    block-size: 1em;
    font-size: var(--cbx-icon-size);
    color: currentColor;
  }

  .placeholder-label {
    flex: 1 1 auto;
    min-inline-size: 0;
    color: var(--cbx-placeholder);
    font-size: var(--cbx-font-size);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    pointer-events: none;
  }

  .value-area {
    display: flex;
    flex: 1 1 auto;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--cbx-gap);
    min-inline-size: 0;
  }

  .field-input {
    flex: 1 1 var(--cbx-input-min-inline);
    min-inline-size: var(--cbx-input-min-inline);
    margin: 0;
    padding: 0;
    border: 0;
    outline: none;
    background: transparent;
    color: inherit;
    font: inherit;
    font-size: var(--cbx-font-size);
    line-height: var(--vu-line-height-snug);
  }

  /* The fieldShell ring (:focus-within on .container) replaces the UA outline. */
  .field-input:focus-visible {
    outline: none;
  }

  .field-input::placeholder {
    color: var(--cbx-placeholder);
  }

  .field-input:disabled {
    cursor: var(--vu-cursor-disabled, not-allowed);
  }

  :host([block]) .field-input {
    min-inline-size: var(--cbx-input-min-inline);
  }

  .chip-container {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: var(--vu-space-1);
    flex: 0 1 auto;
    min-inline-size: 0;
  }

  .chip-container--static {
    flex: 1 1 auto;
  }

  .chip {
    display: inline-flex;
    align-items: center;
    gap: var(--vu-space-0-75);
    min-block-size: var(--vu-control-height-compact-sm);
    padding-block: 0;
    padding-inline: var(--vu-space-1-5) var(--vu-space-half);
    border: 0;
    border-radius: var(--vu-control-radius-sm);
    background: var(--cbx-soft);
    color: var(--cbx-soft-fg);
    font: inherit;
    font-size: var(--vu-font-size-sm);
    line-height: var(--vu-line-height-snug);
  }

  .chip.overflow-chip {
    padding-inline: var(--vu-space-1-5);
    cursor: pointer;
    /* "+N" keeps its sign before the number in RTL too. */
    direction: ltr;
    unicode-bidi: isolate;
    font-variant-numeric: tabular-nums;
  }

  .chip.overflow-chip:focus-visible {
    outline: none;
    box-shadow: var(--vu-focus-ring);
  }

  ${forcedColorsFocusRing(".chip.overflow-chip:focus-visible")}

  /* The value stays on one line and ends with "…" where the field is too narrow for it. */
  .chip[single-select] {
    display: block;
    min-inline-size: 0;
    max-inline-size: 100%;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    background: transparent;
    padding: 0;
    min-block-size: 0;
    font-size: var(--cbx-font-size);
    color: var(--cbx-fg);
  }

  /* Clear, add, chevron, chip-remove: one 24px round icon-button recipe (WCAG 2.5.8). */
  ${iconButton(".clear-button, .dropdown-button, .new-option-btn, .remove-chip, .remove-chip-inner")}

  /* vu-icon is the button itself here: size the glyph on the element. */
  :is(.clear-button, .dropdown-button, .new-option-btn) {
    font-size: var(--cbx-icon-size);
  }

  :is(.remove-chip, .remove-chip-inner) {
    --icon-button-size: var(--vu-control-height-compact-sm);
    font-size: var(--vu-font-size-sm);
  }

  .new-option-btn {
    --icon-button-fg: var(--cbx-accent);
  }

  @media (hover: hover) {
    :is(.clear-button, .remove-chip, .remove-chip-inner):hover {
      color: var(--vu-color-danger-text);
    }
  }

  /* Pop-up button: a fixed up/down chevron pair (it does not flip on open; the
     open state is the ring and the menu itself). */
  .dropdown-button {
    --icon-button-fg: var(--cbx-fg);
    transition: var(--icon-button-transition);
  }

  .loading-indicator {
    --loader-size: var(--vu-indicator-size-sm);
    --loader-color: var(--cbx-accent);
  }

  ${spinnerArc(".loading-indicator")}

  ${overlaySurface(".dropdown, .hidden-chips-dropdown")}

  /* UA [popover] sets inset: 0; with a fixed width, RTL then honours right: 0 over the inline
     left and pins the panel to the viewport edge. Reset so only the computed left/top apply. */
  .dropdown {
    position: fixed;
    inset: auto;
    pointer-events: auto;
    margin: 0;
    overflow: hidden;
    z-index: var(--vu-z-popover);
  }

  .dropdown-scroller {
    display: flex;
    flex-direction: column;
    gap: var(--vu-space-half);
    max-height: var(--cbx-panel-max-height);
    overflow-y: auto;
    ${menuPanelInnerClip}
  }

  /* Virtual rows give the panel no width. This line does: the longest label, without height. */
  .panel-sizer {
    flex: none;
    box-sizing: border-box;
    block-size: 0;
    max-inline-size: var(--cbx-panel-max-inline-size);
    margin-block-end: calc(-1 * var(--vu-space-half));
    /* Room for the row padding and the checkbox or check mark. */
    padding-inline: var(--menu-overlay-row-pad-inline)
      calc(var(--menu-overlay-row-pad-inline) + var(--vu-space-7));
    overflow: hidden;
    visibility: hidden;
    font-size: var(--menu-overlay-row-font-size);
    white-space: nowrap;
  }
  /* The ghost trigger is only as wide as its text: its menu keeps a width options can be read in. */
  :host([variant="ghost"]) .panel-sizer {
    min-inline-size: var(--cbx-panel-min-inline-size, var(--menu-overlay-min-inline-size));
  }

  .dropdown-scroller [data-virtualize-content] {
    flex: 0 0 auto;
    box-sizing: border-box;
    min-width: 0;
    width: 100%;
  }

  .dropdown-scroller [data-virtualize-content] .dropdown-item {
    inline-size: 100%;
    max-inline-size: 100%;
    box-sizing: border-box;
  }

  [part="select-all"] {
    position: sticky;
    top: 0;
    z-index: 1;
    background: var(--menu-overlay-bg);
  }

  .dropdown-loading {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: var(--vu-space-2);
    padding: var(--vu-space-4) var(--vu-space-2-5);
    color: var(--cbx-muted);
    font-size: var(--menu-overlay-row-font-size, var(--cbx-font-size));
  }

  ${rowStates({ row: ".dropdown-item", indicator: false })}

  .dropdown-item {
    --row-press-scale: 0.98;
    display: flex;
    align-items: center;
    gap: var(--vu-space-2);
    padding-block: 0;
    padding-inline: var(--menu-overlay-row-pad-inline);
    ${menuPanelItemCorners}
    cursor: pointer;
    font-size: var(--menu-overlay-row-font-size);
    margin: 0;
  }

  /* Keyboard-active row (aria-activedescendant): the ring alone, and only while keys are in use. */
  .dropdown-scroller[data-keyboard] .dropdown-item.active {
    --row-focus-shadow: var(--row-focus-ring);
  }

  /* Single-select list = a pop-up menu: the row under the pointer takes the neutral fill. */
  :host(:not([multiple])) .dropdown-item:not([aria-disabled="true"]):hover {
    --row-bg: var(--vu-color-default);
    background-color: var(--vu-color-default);
  }
  @media (hover: none) {
    :host(:not([multiple])) .dropdown-item:not(.active):hover {
      --row-bg: transparent;
      background-color: transparent;
      color: inherit;
    }
  }

  /* Under the pointer, one highlight moves from row to row in place of each row's own paint. */
  .dropdown-scroller {
    position: relative;
  }
  ${glidingHighlight(".row-glide")}
  .row-glide {
    ${menuPanelItemCorners}
    background: var(--row-hover-bg);
  }
  :host(:not([multiple])) .row-glide {
    background: var(--vu-color-default);
  }
  .dropdown-scroller[data-gliding] .dropdown-item {
    transition-duration: var(--vu-duration-fast);
  }
  .dropdown-scroller[data-gliding] .dropdown-item[part="option"]:not([aria-selected="true"]):hover,
  :host(:not([multiple])) .dropdown-scroller[data-gliding] .dropdown-item[part="option"]:hover {
    background-color: transparent;
    transition-property: color;
  }
  /* No gap between rows for the pointer to fall into. */
  .dropdown-item[part="option"] {
    position: relative;
  }
  .dropdown-item[part="option"]::before {
    content: "";
    position: absolute;
    inset: calc(var(--vu-space-half) / -2) 0;
  }

  .option-content {
    flex: 1 1 auto;
    min-inline-size: 0;
  }

  .option-content:not(.highlighted-text) {
    display: flex;
    flex-direction: column;
    gap: var(--vu-space-half);
    /* Rows of two or more lines need space between them. */
    padding-block: var(--vu-space-1-5);
  }

  .highlighted-text {
    display: block;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  /* Trailing check for single-select (multi-select rows carry a checkbox). */
  .option-check {
    flex: none;
    margin-inline-start: auto;
    font-size: var(--vu-font-size-md);
    color: currentColor;
  }

  /* Matched characters are emboldened, not coloured (search suggestions). */
  .highlight {
    color: inherit;
    font-weight: var(--vu-font-weight-semibold);
  }

  .hidden-chips-dropdown {
    position: fixed;
    inset: auto;
    inline-size: max-content;
    margin: 0;
    overflow: hidden;
  }

  .hidden-chip-inner {
    padding-block: var(--vu-space-1);
    padding-inline: var(--vu-space-2-5) var(--vu-space-1);
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--vu-space-2);
    font-size: var(--menu-overlay-row-font-size, var(--cbx-font-size));
    ${menuPanelItemCorners}
  }

  @media (prefers-reduced-motion: reduce) {
    .dropdown-button {
      transition-duration: var(--vu-duration-instant);
    }
  }

  @media (prefers-contrast: more) {
    .container {
      --field-shell-border-width: var(--vu-border-width-emphasis);
    }
  }

  ${forcedColorsIcon(".option-check")}

  @media (forced-colors: active) {
    .dropdown-item.active:not([aria-selected="true"]) {
      outline: var(--vu-border-width) solid CanvasText;
      outline-offset: calc(-1 * var(--vu-border-width));
    }
  }
`;
