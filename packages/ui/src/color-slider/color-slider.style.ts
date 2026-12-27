import { css } from "lit";
import { fieldValidationStyles } from "../internals/form/field-validation.style.js";
import { directionHost } from "../internals/styles/direction.css.js";
import { valueThumb, valueThumbTokens } from "../internals/styles/value-thumb.css.js";

/**
 * Horizontal tracks run from the inline-start like every other slider: the track is laid out and
 * painted left → right (gradient, physical `left` thumb, `clientX − rect.left` pointer maths) and
 * the whole track is mirrored with `scale: var(--vu-dir) 1` in RTL, so the minimum (hue 0°,
 * transparent, 0%) sits at the right edge. Pointer and arrow-key maths flip to match in
 * color-slider.ts. Vertical tracks run bottom → top in both directions.
 * Thumb paint is the shared `valueThumb` (same size, ring, elevation and focus as vu-color-area).
 */
export const colorSliderStyles = css`
  ${fieldValidationStyles}
  ${directionHost}
  ${valueThumbTokens}

  :host {
    display: inline-flex;
    flex-direction: column;
    align-items: stretch;
    box-sizing: border-box;
    inline-size: var(--color-slider-length, calc(var(--vu-space-8) * 8));
    color: var(--vu-color-foreground);
    font-family: var(--vu-font-sans);
    user-select: none;
    -webkit-user-select: none;
    touch-action: none;
    position: relative;

    --color-slider-position: 0;
    --color-slider-base: hsl(0 100% 50%);
    --color-slider-track-solid: hsl(0 100% 50%);

    --color-slider-radius: var(--vu-radius-full);
    /* Same thumb as a default (md) vu-slider: 24px white-ringed knob on a 12px gradient rail. */
    --color-slider-track-thickness: var(--color-slider-thickness, var(--vu-space-3));
    --color-slider-thumb-size: var(--vu-space-6);
    --color-slider-check: var(--vu-space-2-5);

    --value-thumb-size: var(--color-slider-thumb-size);
    --value-thumb-bg: var(--color-slider-thumb-color, transparent);
    --value-thumb-ring-color: var(--vu-white);
    --value-thumb-ring-width: var(--vu-border-width-emphasis);
    --value-thumb-shadow:
      0 0 0 var(--vu-border-width) color-mix(in oklab, var(--vu-black) 40%, transparent),
      var(--vu-shadow-raised);
  }

  .color-slider-field {
    display: flex;
    flex-direction: column;
    align-items: stretch;
    min-inline-size: 0;
    inline-size: 100%;
    block-size: 100%;
    flex: 1 1 auto;
  }

  .error-message {
    margin-block-start: var(--vu-space-half);
  }

  :host([orientation="vertical"]) {
    inline-size: var(--color-slider-track-thickness);
    block-size: var(--color-slider-length, 16rem);
  }

  /* Interaction is blocked in JS (pointer + keys); the host keeps a disabled cursor. */
  :host([disabled]) {
    opacity: var(--vu-opacity-disabled-control);
  }

  :host([disabled]) [part="track"] {
    cursor: var(--vu-cursor-disabled);
  }

  :host([readonly]) [part="track"] {
    cursor: default;
  }

  [part="track"] {
    position: relative;
    inline-size: 100%;
    block-size: 100%;
    min-block-size: var(--color-slider-track-thickness);
    border-radius: var(--color-slider-radius);
    box-shadow: inset 0 0 0 var(--vu-border-width)
      color-mix(in oklab, currentColor 12%, transparent);
    cursor: pointer;
    overflow: visible;
    flex: 1 1 auto;
  }

  /* WCAG 2.5.8: the press target is at least 24px across the thin track (and covers the thumb). */
  [part="track"]::before {
    content: "";
    position: absolute;
    inset: 50% auto auto 50%;
    inline-size: 100%;
    block-size: max(100%, var(--vu-target-min));
    translate: -50% -50%;
  }

  :host([orientation="vertical"]) [part="track"]::before {
    inline-size: max(100%, var(--vu-target-min));
    block-size: 100%;
  }

  :host([orientation="vertical"]) [part="track"] {
    inline-size: 100%;
    block-size: 100%;
    min-inline-size: var(--color-slider-track-thickness);
    min-block-size: 0;
  }

  :host(:not([channel="alpha"])) [part="track"] {
    background: var(--color-slider-track-solid);
  }

  :host([channel="alpha"]) [part="track"] {
    background-color: var(--vu-color-surface);
    background-image:
      linear-gradient(
        var(--color-slider-alpha-direction, to right),
        transparent,
        var(--color-slider-base)
      ),
      linear-gradient(
        45deg,
        color-mix(in oklab, currentColor 14%, transparent) 25%,
        transparent 25%,
        transparent 75%,
        color-mix(in oklab, currentColor 14%, transparent) 75%
      ),
      linear-gradient(
        45deg,
        color-mix(in oklab, currentColor 14%, transparent) 25%,
        transparent 25%,
        transparent 75%,
        color-mix(in oklab, currentColor 14%, transparent) 75%
      );
    background-size:
      100% 100%,
      var(--color-slider-check) var(--color-slider-check),
      var(--color-slider-check) var(--color-slider-check);
    background-position:
      0 0,
      0 0,
      calc(var(--color-slider-check) / 2) calc(var(--color-slider-check) / 2);
  }
  :host([channel="alpha"][orientation="horizontal"]) {
    --color-slider-alpha-direction: to right;
  }
  :host([channel="alpha"][orientation="vertical"]) {
    --color-slider-alpha-direction: to top;
  }

  ${valueThumb({
    thumb: '[part="thumb"]',
    focus: ':host(:focus-visible) [part="thumb"]',
    hover: ':host(:not([disabled]):not([readonly])) [part="track"]:hover [part="thumb"]',
    active: ':host(:not([disabled]):not([readonly])) [part="track"]:active [part="thumb"]',
  })}
  /* Held: the handle comes up from the surface, so the finger does not hide the colour. */
  :host(:not([disabled]):not([readonly])) [part="track"]:active [part="thumb"] {
    --value-thumb-press-scale: 1.25;
    --value-thumb-shadow:
      0 0 0 var(--vu-border-width) color-mix(in oklab, var(--vu-black) 40%, transparent),
      var(--vu-shadow-overlay);
  }

  [part="thumb"] {
    position: absolute;
    translate: -50% -50%;
    pointer-events: none;
  }
  /* Mirrors gradient, checkerboard and thumb position together; the round thumb is symmetric. */
  :host([orientation="horizontal"]) [part="track"] {
    scale: var(--vu-dir) 1;
  }

  /* Physical on purpose: positions are measured left → right inside the (mirrored) track. */
  :host([orientation="horizontal"]) [part="thumb"] {
    top: 50%;
    left: calc(var(--color-slider-position) * 1%);
  }
  :host([orientation="vertical"]) [part="thumb"] {
    left: 50%;
    top: calc((100 - var(--color-slider-position)) * 1%);
  }

  :host(:focus) {
    outline: none;
  }

  :host(:focus-visible) [part="track"] {
    box-shadow: none;
  }

  [part="live"] {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    margin: -1px;
    padding: 0;
    border: 0;
    overflow: hidden;
    clip: rect(0, 0, 0, 0);
    clip-path: inset(50%);
    white-space: nowrap;
  }

  @media (prefers-contrast: more) {
    :host {
      --value-thumb-shadow: 0 0 0 var(--vu-border-width-emphasis) var(--vu-color-foreground);
    }
    [part="track"] {
      box-shadow: inset 0 0 0 var(--vu-border-width-emphasis) currentColor;
    }
  }

  @media (prefers-reduced-transparency: reduce) {
    :host([disabled]) {
      opacity: 1;
      filter: grayscale(1);
    }
  }

  @media (forced-colors: active) {
    [part="track"] {
      forced-color-adjust: none;
      box-shadow: inset 0 0 0 1px CanvasText;
    }
    :host(:focus-visible) [part="track"] {
      box-shadow: none;
    }

    [part="thumb"] {
      forced-color-adjust: none;
      background-color: Highlight;
      border-color: Canvas;
      outline: var(--vu-border-width) solid CanvasText;
    }
  }
`;
