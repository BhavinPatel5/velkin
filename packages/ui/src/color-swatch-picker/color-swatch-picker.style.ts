import { css } from "lit";
import { fieldValidationStyles } from "../internals/form/field-validation.style.js";

export const colorSwatchPickerStyles = css`
  ${fieldValidationStyles}

  :host {
    display: inline-block;
    box-sizing: border-box;
    color: var(--vu-color-foreground);
    font-family: var(--vu-font-sans);

    --color-swatch-picker-columns: 0;
    /* Palette grids: 8px between wells. */
    --color-swatch-picker-gap: var(--vu-space-2);
    --color-swatch-picker-width: auto;
  }

  /* WCAG 2.5.8 spacing: swatch + gap >= --vu-target-min (sm 18px swatches). */
  :host([size="sm"]) {
    --color-swatch-picker-gap: calc(var(--vu-target-min) - var(--vu-space-4-5));
  }

  :host([size="md"]) {
    --color-swatch-picker-gap: var(--vu-space-2);
  }

  :host([size="lg"]) {
    --color-swatch-picker-gap: var(--vu-space-2);
  }

  .color-swatch-picker-field {
    display: flex;
    flex-direction: column;
    align-items: stretch;
    min-inline-size: 0;
  }

  [part="base"] {
    position: relative;
  }

  /* Same ring as a selected swatch; it travels between two of them. */
  .gliding-ring {
    border-radius: var(--vu-radius-full);
    outline: var(--vu-border-width-emphasis) solid
      var(--gliding-ring-color, var(--vu-color-foreground));
    outline-offset: calc(-1 * var(--vu-border-width-emphasis));
  }
  :host([shape="square"]) .gliding-ring {
    border-radius: var(--vu-radius-sm);
  }

  .error-message {
    margin-block-start: var(--vu-space-half);
  }

  /* Clicks and keys are blocked in JS; the picker dims once, so its swatches do not dim again. */
  :host([disabled]) {
    opacity: var(--vu-opacity-disabled-control);
    cursor: var(--vu-cursor-disabled);
  }

  :host([disabled]) vu-color-swatch,
  :host([disabled]) ::slotted(vu-color-swatch) {
    opacity: 1;
  }

  :host([layout="grid"]) [part="base"] {
    display: grid;
    gap: var(--color-swatch-picker-gap);
    grid-template-columns: var(--color-swatch-picker-template);
    inline-size: var(--color-swatch-picker-width);
    max-inline-size: 100%;
  }

  /* Auto columns: one row that wraps at the container edge, like the color palette. A grid
     with repeat(auto-fill) has no definite width inside the shrink-to-fit host and collapses to
     a single column. */
  :host([layout="grid"]) [part="base"].auto-columns {
    display: flex;
    flex-wrap: wrap;
  }

  :host([layout="stack"]) [part="base"] {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: var(--color-swatch-picker-gap);
    inline-size: var(--color-swatch-picker-width);
    max-inline-size: 100%;
  }

  @media (prefers-reduced-motion: reduce) {
    :host([layout="grid"]) [part="base"],
    :host([layout="stack"]) [part="base"] {
      transition-duration: var(--vu-duration-instant);
    }
  }

  @media (prefers-contrast: more) {
    :host([layout="grid"]) [part="base"],
    :host([layout="stack"]) [part="base"] {
      outline: var(--vu-border-width-emphasis) solid transparent;
    }
  }

  @media (prefers-reduced-transparency: reduce) {
    :host([disabled]) {
      opacity: 1;
      filter: grayscale(1);
    }
  }

  @media (forced-colors: active) {
    :host([disabled]) {
      opacity: 1;
      color: GrayText;
    }
  }
`;
