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
 *
 * Unchecked thumb uses the 3:1 control border so the off state is perceivable on any surface
 *; checked thumb uses the intent foreground on the filled track.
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
    font-weight: var(--vu-font-weight-normal);
    line-height: var(--vu-line-height-snug);
    letter-spacing: var(--vu-letter-spacing-normal);
    -webkit-tap-highlight-color: transparent;

    /* On = system green. */
    --sw-strong: var(--vu-color-success);
    --sw-strong-fg: var(--vu-white);
    --sw-strong-hover: var(--vu-color-success-hover);

    /* Geometry at md: 43 × 26 track, 22 thumb, 2px inset (1px padding + 1px transparent border).
       The thumb is always white with a soft shadow, on and off. */
    --switch-track-h: calc(var(--vu-spacing) * 6.5);
    --switch-inset: var(--vu-border-width);
    /* Label-to-track gap 8 (6 / 10 at sm / lg), as vu-checkbox / vu-radio. */
    --switch-gap: var(--vu-space-2);
    --switch-thumb: calc(
      var(--switch-track-h) - (var(--switch-inset) * 2) - (var(--vu-border-width) * 2)
    );
    --switch-track-w: calc(var(--switch-track-h) * 1.645);
    --switch-travel: calc(
      var(--switch-track-w) - var(--switch-thumb) - (var(--switch-inset) * 2) -
        (var(--vu-border-width) * 2)
    );
    --switch-thumb-bg: var(--vu-white);
    --switch-thumb-checked-bg: var(--vu-white);
    /* Falls straight down with a negative spread so it never haloes past the track edge. */
    --switch-thumb-shadow: 0 3px 4px -2px var(--vu-shadow-key);
    --switch-thumb-checked-shadow: var(--switch-thumb-shadow);

    /* selectionToggle knobs */
    --toggle-accent: var(--sw-strong);
    --toggle-accent-hover: var(--sw-strong-hover);
    --toggle-accent-fg: var(--sw-strong-fg);
    /* Off track: translucent neutral, no stroke. */
    --toggle-bg: color-mix(in oklab, var(--vu-color-foreground) 16%, transparent);
    --toggle-bg-hover: color-mix(in oklab, var(--vu-color-foreground) 22%, transparent);
    --toggle-border-color: transparent;
    --toggle-border-color-hover: transparent;
    --toggle-checked-border-color: transparent;
    --toggle-checked-border-color-hover: transparent;
    --toggle-size: var(--switch-track-w);
    --toggle-gap: var(--switch-gap);
    /* Thumb travel and track fill share one duration. */
    --toggle-glyph-duration: var(--vu-duration-enter);
  }

  /* sm = compact (≈ 33 × 20); lg = the 51 × 31 touch size. */
  :host([size="sm"]) {
    --switch-track-h: calc(var(--vu-spacing) * 5);
    --switch-gap: var(--vu-space-1-5);
  }

  :host([size="lg"]) {
    --switch-track-h: calc(var(--vu-spacing) * 7.75);
    --switch-gap: var(--vu-space-2-5);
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

  /* Order: label leads, the switch trails. Given a width (a settings row), the track sits at
     the trailing edge; shrink-wrapped, it follows the label at the gap. DOM order is unchanged. */
  .swx {
    display: inline-flex;
    flex: 1 1 auto;
    justify-content: space-between;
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
    order: 1;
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
    inline-size: var(--switch-thumb);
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

  /* The label leads, so hint / error line up with it: no indent past the track. */
  .switch-hint,
  .error-message {
    padding-inline-start: 0;
  }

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
