import { css } from "lit";
import { fieldValidationStyles } from "../internals/form/field-validation.style.js";
import { valueThumb, valueThumbTokens } from "../internals/styles/value-thumb.css.js";

/**
 * Colour planes are physical, not mirrored: the gradient runs left → right and
 * pointer maths use `clientX − rect.left`, so the thumb uses physical `left` / `top` in RTL too.
 * Thumb paint is the shared `valueThumb` (same size, ring, elevation and focus as vu-color-slider).
 */
export const colorAreaStyles = css`
  ${fieldValidationStyles}
  ${valueThumbTokens}

  :host {
    display: inline-flex;
    flex-direction: column;
    align-items: stretch;
    box-sizing: border-box;
    inline-size: var(--color-area-size, 16rem);
    block-size: var(--color-area-size, 16rem);
    color: var(--vu-color-foreground);
    font-family: var(--vu-font-sans);
    user-select: none;
    -webkit-user-select: none;
    touch-action: none;
    position: relative;

    --color-area-hue: 0;
    --color-area-saturation: 100;
    --color-area-brightness: 100;
    --color-area-color: hsl(0 100% 50%);
    --color-area-thumb-x-pct: 100;
    --color-area-thumb-y-pct: 100;

    --color-area-thumb-size: var(--vu-thumb-size-md);
    --color-area-radius: var(--vu-radius-md);
    --color-area-dot-color: color-mix(in oklab, var(--vu-white) 45%, transparent);
    --color-area-dot-size: var(--vu-space-0-75);
    --color-area-dot-gap: 16.6667%;

    /* Colour thumb: current colour inside a white ring with a dark hairline (reads on any hue). */
    --value-thumb-size: var(--color-area-thumb-size);
    --value-thumb-bg: var(--color-area-color);
    --value-thumb-ring-color: var(--vu-white);
    --value-thumb-ring-width: var(--vu-border-width-emphasis);
    --value-thumb-shadow:
      0 0 0 var(--vu-border-width) color-mix(in oklab, var(--vu-black) 40%, transparent),
      var(--vu-shadow-raised);
  }

  /* Interaction is blocked in JS (pointer + keys); the host keeps a disabled cursor. */
  :host([disabled]) {
    opacity: var(--vu-opacity-disabled-control);
  }

  :host([disabled]) [part="base"] {
    cursor: var(--vu-cursor-disabled);
  }

  :host([readonly]) [part="base"] {
    cursor: default;
  }

  .color-area-field {
    display: flex;
    flex: 1 1 auto;
    flex-direction: column;
    align-items: stretch;
    min-inline-size: 0;
    block-size: 100%;
  }

  .error-message {
    margin-block-start: var(--vu-space-half);
  }

  [part="base"] {
    position: relative;
    flex: 1 1 auto;
    inline-size: 100%;
    block-size: 100%;
    min-block-size: 0;
    border-radius: var(--color-area-radius);
    box-shadow:
      inset 0 0 0 var(--vu-border-width) color-mix(in oklab, currentColor 12%, transparent),
      var(--vu-shadow-surface);
    cursor: crosshair;
    /* Clip canvas/dots via their own radius — keep thumb focus ring visible. */
    overflow: visible;
  }

  :host([planerenderer="css"]) [part="base"] {
    background-color: hsl(var(--color-area-hue) 100% 50%);
    background-image:
      linear-gradient(to bottom, transparent, #000), linear-gradient(to right, #fff, transparent);
  }

  :host([planerenderer="canvas"]) [part="base"] {
    background-color: transparent;
    background-image: none;
  }

  canvas.plane {
    position: absolute;
    inset: 0;
    display: block;
    inline-size: 100%;
    block-size: 100%;
    pointer-events: none;
    border-radius: var(--color-area-radius);
    overflow: hidden;
  }

  canvas.plane[hidden] {
    display: none;
  }

  ${valueThumb({
    thumb: '[part="thumb"]',
    focus: ':host(:focus-visible) [part="thumb"]',
    hover: ':host(:not([disabled]):not([readonly])) [part="base"]:hover [part="thumb"]',
    active: ':host(:not([disabled]):not([readonly])) [part="base"]:active [part="thumb"]',
  })}
  /* Held: the handle comes up from the surface, so the finger does not hide the colour. */
  :host(:not([disabled]):not([readonly])) [part="base"]:active [part="thumb"] {
    --value-thumb-press-scale: 1.25;
    --value-thumb-shadow:
      0 0 0 var(--vu-border-width) color-mix(in oklab, var(--vu-black) 40%, transparent),
      var(--vu-shadow-overlay);
  }

  /* Physical on purpose: the plane does not mirror in RTL. */
  [part="thumb"] {
    position: absolute;
    left: calc(var(--color-area-thumb-x-pct) * 1%);
    top: calc((100 - var(--color-area-thumb-y-pct)) * 1%);
    translate: -50% -50%;
    pointer-events: none;
  }

  [part="dots"] {
    position: absolute;
    inset: 0;
    pointer-events: none;
    overflow: hidden;
    background-image: radial-gradient(
      circle at center,
      var(--color-area-dot-color) 0,
      var(--color-area-dot-color) calc(var(--color-area-dot-size) / 2),
      transparent calc(var(--color-area-dot-size) / 2 + 0.5px)
    );
    background-size: var(--color-area-dot-gap) var(--color-area-dot-gap);
    background-position: calc(var(--color-area-dot-gap) / 2) calc(var(--color-area-dot-gap) / 2);
    mix-blend-mode: difference;
    border-radius: var(--color-area-radius);
  }

  :host(:focus) {
    outline: none;
  }

  :host(:focus-visible) [part="base"] {
    box-shadow: var(--vu-shadow-surface);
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
    [part="base"] {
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
    :host([planerenderer="css"]) [part="base"] {
      forced-color-adjust: none;
      box-shadow: inset 0 0 0 1px CanvasText;
    }
    :host([planerenderer="canvas"]) canvas.plane {
      forced-color-adjust: none;
      opacity: 0.85;
    }
    [part="thumb"] {
      forced-color-adjust: none;
      background-color: Highlight;
      border-color: Canvas;
      outline: var(--vu-border-width) solid CanvasText;
    }
    :host(:focus-visible) [part="base"] {
      box-shadow: none;
    }
    [part="dots"] {
      mix-blend-mode: normal;
      background-image: radial-gradient(
        circle at center,
        CanvasText 0,
        CanvasText calc(var(--color-area-dot-size) / 2),
        transparent calc(var(--color-area-dot-size) / 2 + 0.5px)
      );
    }
  }
`;
