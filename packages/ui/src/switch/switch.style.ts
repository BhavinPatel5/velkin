import { css } from "lit";
import { fieldValidationStyles } from "../internals/form/field-validation.style.js";
import { controlSizeMetricsTokens } from "../internals/styles/control-size-metrics.css.js";
import { directionHost } from "../internals/styles/direction.css.js";
import {
  selectionToggle,
  selectionToggleTokens,
} from "../internals/styles/selection-toggle.css.js";
import { surfaceToneInteractionHost } from "../internals/styles/surface-tone-interaction.css.js";

/**
 * Track paint comes from `selectionToggle` (hover matrix, press, focus, invalid edge, 24px hit
 * box, hint indent under the label, PRM, contrast and forced colours). This file keeps track /
 * thumb geometry, thumb travel and the intent → `--toggle-*` mapping.
 */
export const switchStyles = css`
  ${fieldValidationStyles}
  ${controlSizeMetricsTokens}
  ${surfaceToneInteractionHost}
  ${directionHost}
  ${selectionToggleTokens}
  :host {
    display: block;
    box-sizing: border-box;
    position: relative;
    font-family: var(--vu-font-sans);
    font-size: var(--vu-csm-action-font-size);
    font-weight: var(--vu-font-weight-medium);
    line-height: var(--vu-line-height-snug);
    letter-spacing: var(--vu-letter-spacing-normal);
    -webkit-tap-highlight-color: transparent;

    --sw-strong: var(--vu-color-accent);
    --sw-strong-fg: var(--vu-white);
    --sw-strong-hover: var(--vu-color-accent-hover);

    /* Geometry at md: 40 × 20 track, 22 × 16 pill thumb, 2px inset (1px padding + 1px transparent
       border). The thumb is always white with a soft shadow, on and off. */
    --switch-track-h: var(--vu-space-5);
    --switch-inset: var(--vu-border-width);
    --switch-gap: var(--vu-space-3);
    --switch-thumb: calc(
      var(--switch-track-h) - (var(--switch-inset) * 2) - (var(--vu-border-width) * 2)
    );
    --switch-thumb-w: calc(var(--switch-thumb) * 1.375);
    --switch-track-w: calc(var(--switch-track-h) * 2);
    --switch-travel: calc(
      var(--switch-track-w) - var(--switch-thumb-w) - (var(--switch-inset) * 2) -
        (var(--vu-border-width) * 2)
    );
    --switch-thumb-bg: var(--vu-white);
    --switch-thumb-checked-bg: var(--vu-white);
    --switch-thumb-shadow: 0 1px 2px 0 var(--vu-shadow-key);
    --switch-thumb-checked-shadow: var(--switch-thumb-shadow);

    /* selectionToggle knobs */
    --toggle-accent: var(--sw-strong);
    --toggle-accent-hover: var(--sw-strong-hover);
    --toggle-accent-fg: var(--sw-strong-fg);
    /* Off track: the neutral fill, no stroke. */
    --toggle-bg: var(--vu-color-default);
    --toggle-bg-hover: color-mix(in oklab, var(--vu-color-default) 80%, transparent);
    --toggle-border-color: transparent;
    --toggle-border-color-hover: transparent;
    --toggle-checked-border-color: transparent;
    --toggle-checked-border-color-hover: transparent;
    --toggle-size: var(--switch-track-w);
    --toggle-gap: var(--switch-gap);
    /* Thumb travel and track fill share one duration. */
    --toggle-glyph-duration: var(--vu-duration-enter);
  }

  /* 32 × 16 and 48 × 24. */
  :host([size="sm"]) {
    --switch-track-h: var(--vu-space-4);
  }

  :host([size="lg"]) {
    --switch-track-h: var(--vu-space-6);
  }

  :host([disabled]) {
    opacity: var(--vu-opacity-disabled-control);
  }

  .switch-field {
    display: flex;
    flex: 1 1 auto;
    min-inline-size: 0;
    flex-direction: column;
    align-items: stretch;
  }

  .switch-wrapper {
    position: relative;
    display: flex;
    align-items: center;
    gap: var(--switch-gap);
  }

  .switch-wrapper.no-text {
    gap: 0;
  }

  .switch-label-text {
    /* Above the control's transparent hit box. */
    position: relative;
    /* Bidi-safe label: own text direction, aligned by the host's direction. */
    unicode-bidi: plaintext;
    text-align: left;
    color: var(--vu-color-foreground);
    font-size: inherit;
    line-height: var(--vu-line-height-snug);
    min-inline-size: 0;
  }
  :host(:dir(rtl)) .switch-label-text {
    text-align: right;
  }

  ::slotted(*) {
    position: relative;
    font-size: inherit;
    line-height: var(--vu-line-height-snug);
  }

  /* The track leads and the label follows it, as in vu-checkbox and vu-radio. */
  .swx {
    display: inline-flex;
    flex: 1 1 auto;
    align-items: center;
    gap: var(--switch-gap);
    margin: 0;
    padding: 0;
    min-block-size: var(--switch-track-h);
    cursor: pointer;
    user-select: none;
  }

  :host([readonly]) .swx {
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

  /* Geometry only; fill and edge colours come from selectionToggle. */
  .track {
    position: relative;
    display: inline-flex;
    flex-shrink: 0;
    align-items: center;
    justify-content: flex-start;
    inline-size: var(--switch-track-w);
    block-size: var(--switch-track-h);
    padding: var(--switch-inset);
    border-radius: var(--vu-radius-full);
    border-width: var(--vu-border-width);
    border-style: solid;
    /* The thumb's shadow and press-stretch must not be clipped by the track. */
    overflow: visible;
  }

  .thumb {
    flex-shrink: 0;
    box-sizing: border-box;
    inline-size: var(--switch-thumb-w);
    block-size: var(--switch-thumb);
    border-radius: var(--vu-radius-full);
    background-color: var(--switch-thumb-bg);
    box-shadow: var(--switch-thumb-shadow);
    translate: 0 0;
    /* The press-stretch anchors to the edge the thumb rests on and grows toward the middle, so it
       never pushes past the track inset (start side when off, end side when on; RTL via --vu-dir). */
    transform-origin: calc(50% - var(--vu-dir) * 50%) 50%;
    pointer-events: none;
  }

  .switch-hint,
  .error-message {
    white-space: normal;
    pointer-events: none;
    margin-block-start: var(--vu-space-half);
    text-align: start;
  }

  ${selectionToggle({
    control: ".swx",
    visual: ".track",
    indeterminate: "",
    glyph: ".thumb",
    hint: ".switch-hint, .error-message",
  })}

  /* Thumb paint changes with its travel (the module only lists transforms for the glyph). */
  .swx .thumb {
    transition:
      translate var(--toggle-glyph-duration) var(--vu-ease-out-fluid),
      scale var(--vu-duration-press) var(--vu-ease-out-fluid),
      background-color var(--toggle-glyph-duration) var(--vu-ease-out-cubic),
      box-shadow var(--toggle-glyph-duration) var(--vu-ease-out-cubic);
  }

  .swx.checked .thumb {
    transform-origin: calc(50% + var(--vu-dir) * 50%) 50%;
    background-color: var(--switch-thumb-checked-bg);
    box-shadow: var(--switch-thumb-checked-shadow);
    translate: calc(var(--vu-dir) * var(--switch-travel)) 0;
  }

  /* Press: the thumb stretches a little while the track scales down. */
  :host(:not([disabled]):not([readonly])) .swx:active .thumb {
    scale: 1.15 1;
  }

  :host([validationactive][showerrors]:is(:invalid, [invalid])) .error-message {
    display: block;
  }

  @media (prefers-reduced-motion: reduce) {
    .swx .thumb {
      transition-duration: var(--vu-duration-instant);
    }

    :host(:not([disabled]):not([readonly])) .swx:active .thumb {
      scale: none;
    }
  }

  @media (prefers-contrast: more) {
    input[type="checkbox"]:focus-visible + .swx .track {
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

  @media (forced-colors: active) {
    /* Thumb is a background-only shape: keep it visible against the forced Canvas track. */
    .thumb {
      forced-color-adjust: none;
      background-color: CanvasText;
    }

    .swx.checked .thumb {
      background-color: HighlightText;
    }

    :host([disabled]) .thumb {
      background-color: GrayText;
    }
  }
`;
