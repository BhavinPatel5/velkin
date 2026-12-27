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
 * Radio paint comes from `selectionToggle` (hover matrix incl. checked-hover, press, focus,
 * invalid edge, 24px hit box, hint indent, PRM, contrast and forced colours).
 * This file keeps geometry, the accent → `--toggle-*` mapping and size knobs.
 */
export const radioStyles = css`
  ${fieldValidationStyles}
  ${controlSizeMetricsTokens}
  ${surfaceToneInteractionHost}
  ${selectionToggleTokens}
  :host {
    /* Checked accent: the theme accent (one per app). */
    --rd-strong: var(--vu-color-accent);
    --rd-strong-fg: var(--vu-color-accent-foreground);
    --rd-strong-hover: var(--vu-color-accent-hover);

    display: block;
    box-sizing: border-box;
    position: relative;
    font-family: var(--vu-font-sans);
    font-size: var(--vu-csm-action-font-size);
    font-weight: var(--vu-font-weight-normal);
    line-height: var(--vu-line-height-snug);
    letter-spacing: var(--vu-letter-spacing-normal);
    -webkit-tap-highlight-color: transparent;

    --radio-ring: var(--vu-space-5);
    /* Ring-to-label gap 8 (6 / 10 at sm / lg), same as vu-checkbox. */
    --radio-gap: var(--vu-space-2);
    --radio-dot: var(--vu-space-2-5);

    /* selectionToggle knobs */
    --toggle-accent: var(--rd-strong);
    --toggle-accent-hover: var(--rd-strong-hover);
    --toggle-accent-fg: var(--rd-strong-fg);
    --toggle-bg: var(--host-surface-bg);
    --toggle-bg-hover: var(--surface-tone-hover);
    --toggle-size: var(--radio-ring);
    --toggle-gap: var(--radio-gap);
    --toggle-glyph-duration: var(--vu-duration-normal);
  }

  :host([size="sm"]) {
    --radio-ring: var(--vu-space-4);
    --radio-gap: var(--vu-space-1-5);
    --radio-dot: var(--vu-space-2);
  }

  :host([size="lg"]) {
    --radio-ring: var(--vu-space-6);
    --radio-gap: var(--vu-space-2-5);
    --radio-dot: var(--vu-space-3);
  }

  :host([disabled]) {
    opacity: var(--vu-opacity-disabled-control);
  }

  .radio-field {
    display: flex;
    flex-direction: column;
    align-items: stretch;
  }

  .radio-wrapper {
    position: relative;
    display: flex;
    align-items: center;
    gap: var(--radio-gap);
  }

  .radio-wrapper.no-text {
    gap: 0;
  }

  .radio-label-text {
    /* Above the control's transparent hit box. */
    position: relative;
    /* Bidi-safe label: own text direction, aligned by the host's direction (as vu-checkbox). */
    unicode-bidi: plaintext;
    text-align: left;
    color: var(--vu-color-foreground);
    font-size: inherit;
    line-height: inherit;
    min-inline-size: 0;
  }
  :host(:dir(rtl)) .radio-label-text {
    text-align: right;
  }

  ::slotted(*) {
    position: relative;
    font-size: inherit;
    line-height: inherit;
  }

  /* A wrapping label keeps the ring on its first line (centred on that line box). */
  .rdx {
    display: inline-flex;
    align-items: flex-start;
    gap: var(--radio-gap);
    margin: 0;
    padding: 0;
    min-block-size: var(--radio-ring);
    cursor: pointer;
    user-select: none;
  }

  :host([readonly]) .rdx {
    cursor: default;
  }

  input[type="radio"] {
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

  .radio-wrapper:not(.no-text) .ring {
    margin-block-start: max(
      var(--vu-space-0),
      calc((var(--vu-line-height-snug) * 1em - var(--radio-ring)) / 2)
    );
  }

  /* Geometry only; fill and edge colours come from selectionToggle. */
  .ring {
    position: relative;
    flex-shrink: 0;
    inline-size: var(--radio-ring);
    block-size: var(--radio-ring);
    border-radius: var(--vu-radius-full);
    border-width: var(--vu-border-width);
    border-style: solid;
    display: inline-flex;
    align-items: center;
    justify-content: center;
  }

  .ring::after {
    content: "";
    inline-size: var(--radio-dot);
    block-size: var(--radio-dot);
    border-radius: var(--vu-radius-full);
    background-color: currentColor;
    opacity: 0;
    /* Expressive themes grow the dot from nothing. */
    scale: calc(0.5 * (1 - var(--vu-motion-amount, 0)));
  }

  .radio-hint,
  .error-message {
    white-space: normal;
    pointer-events: none;
    margin-block-start: var(--vu-space-half);
    text-align: start;
  }

  ${selectionToggle({
    control: ".rdx",
    visual: ".ring",
    indeterminate: "",
    glyph: ".ring::after",
    hint: ".radio-hint, .error-message",
  })}

  ${selectionCard(".rdx")}

  /* Leaving: the dot keeps its colour while it fades. */
  .rdx:not(.checked) .ring::after {
    background-color: var(--vu-color-accent-foreground);
  }
  .rdx.checked .ring::after {
    opacity: 1;
    scale: 1;
  }

  /* A pressed radio's dot springs in; one chosen with the arrow keys only appears. */
  input:not(:focus-visible) + .rdx.checked .ring::after {
    transition:
      opacity var(--toggle-glyph-duration) var(--vu-ease-out-cubic),
      scale
        calc(
          var(--toggle-glyph-duration) + var(--vu-motion-amount, 0) *
            (var(--vu-duration-slow) - var(--toggle-glyph-duration))
        )
        var(--vu-ease-pop);
  }

  :host([validationactive][showerrors]:is(:invalid, [invalid])) .error-message {
    display: block;
  }

  @media (prefers-reduced-motion: reduce) {
    /* The module's reset covers child elements, not the ::after dot. */
    .rdx .ring::after,
    input:not(:focus-visible) + .rdx.checked .ring::after {
      transition-duration: var(--vu-duration-instant);
    }
  }

  @media (prefers-contrast: more) {
    input[type="radio"]:focus-visible + .rdx .ring {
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
