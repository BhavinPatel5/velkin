import { css } from "lit";
import { fieldValidationStyles } from "../internals/form/field-validation.style.js";
import { controlSizeMetricsTokens } from "../internals/styles/control-size-metrics.css.js";
import { selectionCard } from "../internals/styles/selection-card.css.js";
import {
  selectionToggle,
  selectionToggleTokens,
} from "../internals/styles/selection-toggle.css.js";
import { surfaceToneInteractionHost } from "../internals/styles/surface-tone-interaction.css.js";

/**
 * Checkbox paint comes from `selectionToggle` (idle / checked / mixed hover matrix, press,
 * focus, invalid edge, 24px hit box, hint indent, PRM, contrast and forced colours).
 * This file keeps geometry, the accent → `--toggle-*` mapping and size knobs.
 */
export const checkboxStyles = css`
  ${fieldValidationStyles}
  ${controlSizeMetricsTokens}
  ${surfaceToneInteractionHost}
  ${selectionToggleTokens}
  :host {
    display: block;
    box-sizing: border-box;
    position: relative;
    font-family: var(--vu-font-sans);
    font-size: var(--vu-csm-action-font-size);
    font-weight: var(--vu-font-weight-normal);
    line-height: var(--vu-line-height-snug);
    letter-spacing: var(--vu-letter-spacing-normal);
    -webkit-tap-highlight-color: transparent;

    /* Checked accent: the theme accent (one per app). */
    --cb-strong: var(--vu-color-accent);
    --cb-strong-fg: var(--vu-color-accent-foreground);
    --cb-strong-hover: var(--vu-color-accent-hover);

    /* Box tracks size with label type — was space-4 (16px) and looked undersized vs text. */
    --checkbox-box: var(--vu-space-5);
    /* Box-to-label gap 8 (6 / 10 at sm / lg): the shared action gap (4–6) crowded the label. */
    --checkbox-gap: var(--vu-space-2);
    /* Small-box corners: --vu-control-radius-* is sized for buttons and looks circular here. */
    --checkbox-radius: var(--vu-radius-sm);

    /* selectionToggle knobs */
    --toggle-accent: var(--cb-strong);
    --toggle-accent-hover: var(--cb-strong-hover);
    --toggle-accent-fg: var(--cb-strong-fg);
    --toggle-bg: var(--host-surface-bg);
    --toggle-bg-hover: var(--surface-tone-hover);
    --toggle-size: var(--checkbox-box);
    --toggle-gap: var(--checkbox-gap);
    /* Fill and glyph land together. */
    --toggle-glyph-duration: var(--vu-duration-normal);
  }

  :host([size="sm"]) {
    --checkbox-box: var(--vu-space-4);
    --checkbox-gap: var(--vu-space-1-5);
    /* Corner scales with the box (≈ 0.25 × size) so every size keeps one shape. */
    --checkbox-radius: calc(var(--vu-radius) * 0.4);
  }

  :host([size="lg"]) {
    --checkbox-box: var(--vu-space-6);
    --checkbox-gap: var(--vu-space-2-5);
    --checkbox-radius: calc(var(--vu-radius) * 0.6);
  }

  :host([disabled]) {
    opacity: var(--vu-opacity-disabled-control);
  }

  .checkbox-field {
    display: flex;
    flex-direction: column;
    align-items: stretch;
  }

  .checkbox-wrapper {
    position: relative;
    display: flex;
    align-items: center;
    gap: var(--checkbox-gap);
  }

  .checkbox-wrapper.no-text {
    gap: 0;
  }

  .checkbox-label-text {
    /* Above the control's transparent hit box. */
    position: relative;
    /* Bidi-safe label (see .field-hint): own text direction, aligned by the host's direction. */
    unicode-bidi: plaintext;
    text-align: left;
    color: var(--vu-color-foreground);
    font-size: inherit;
    line-height: inherit;
    min-inline-size: 0;
  }
  :host(:dir(rtl)) .checkbox-label-text {
    text-align: right;
  }

  ::slotted(*) {
    /* Keeps links in a slotted label clickable above the hit box. */
    position: relative;
    font-size: inherit;
    line-height: inherit;
  }

  /* A wrapping label keeps the box on its first line (centred on that line box). */
  .cbx {
    display: inline-flex;
    align-items: flex-start;
    gap: var(--checkbox-gap);
    margin: 0;
    padding: 0;
    min-block-size: var(--checkbox-box);
    cursor: pointer;
    user-select: none;
  }

  :host([readonly]) .cbx {
    cursor: default;
  }

  input[type="checkbox"] {
    position: absolute;
    opacity: 0;
    inline-size: var(--vu-border-width);
    block-size: var(--vu-border-width);
    margin: 0;
    padding: 0;
    border: 0;
    clip: rect(0, 0, 0, 0);
    clip-path: inset(50%);
    overflow: hidden;
    white-space: nowrap;
  }

  .checkbox-wrapper:not(.no-text) .box {
    margin-block-start: max(
      var(--vu-space-0),
      calc((var(--vu-line-height-snug) * 1em - var(--checkbox-box)) / 2)
    );
  }

  /* Geometry only; fill and edge colours come from selectionToggle. */
  .box {
    position: relative;
    flex-shrink: 0;
    inline-size: var(--checkbox-box);
    block-size: var(--checkbox-box);
    border-radius: var(--checkbox-radius);
    border-width: var(--vu-border-width);
    border-style: solid;
    display: inline-flex;
    align-items: center;
    justify-content: center;
  }

  .box svg.checkmark {
    position: absolute;
    inset: 0;
    margin: auto;
    inline-size: calc(var(--checkbox-box) * 0.58);
    block-size: calc(var(--checkbox-box) * 0.48);
    fill: none;
    stroke: currentColor;
    stroke-width: 2.25;
    stroke-linecap: round;
    stroke-linejoin: round;
    opacity: 0;
    scale: 0.5;
  }

  .indeterminate-line {
    position: absolute;
    inline-size: calc(var(--checkbox-box) * 0.45);
    block-size: var(--vu-border-width-emphasis);
    background-color: currentColor;
    border-radius: var(--vu-border-width);
    opacity: 0;
    scale: 0.5 1;
  }

  .checkbox-hint,
  .error-message {
    white-space: normal;
    pointer-events: none;
    margin-block-start: var(--vu-space-half);
    text-align: start;
  }

  ${selectionToggle({
    control: ".cbx",
    visual: ".box",
    glyph: "svg.checkmark, .indeterminate-line",
    hint: ".checkbox-hint, .error-message",
  })}

  ${selectionCard(".cbx")}

  .cbx.checked .box svg.checkmark {
    opacity: 1;
    scale: 1;
  }

  :host([indeterminate]) .cbx .box svg.checkmark {
    opacity: 0;
    scale: 0.5;
  }

  :host([indeterminate]) .indeterminate-line {
    opacity: 1;
    scale: 1;
  }

  :host([validationactive][showerrors]:is(:invalid, [invalid])) .error-message {
    display: block;
  }

  @media (prefers-contrast: more) {
    input[type="checkbox"]:focus-visible + .cbx .box {
      box-shadow: none;
      outline: var(--vu-border-width-emphasis) solid var(--vu-color-foreground);
      outline-offset: var(--vu-space-half);
    }
  }

  @media (prefers-reduced-transparency: reduce) {
    :host([disabled]) {
      opacity: 1;
      filter: grayscale(1);
    }
  }
`;
