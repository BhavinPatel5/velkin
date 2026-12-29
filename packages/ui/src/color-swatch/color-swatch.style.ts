import { css, unsafeCSS } from "lit";
import { pressFeedback, pressFeedbackTokens } from "../internals/styles/press-feedback.css.js";

const INTERACTIVE = ":host([selectable]:not([disabled]):not([readonly]))";

/**
 * Box-shadow layers on the base compose through vars, so hover lift, the token focus ring and the
 * hairline never overwrite each other. The selected ring is foreground-coloured, independent of
 * the swatch colour.
 */
export const colorSwatchStyles = css`
  ${pressFeedbackTokens}
  :host {
    display: inline-block;
    box-sizing: border-box;
    color: var(--vu-color-foreground);
    font-family: var(--vu-font-sans);
    /* Same heights as buttons and fields (24 / 32 / 36). */
    --color-swatch-size: var(--vu-space-8);
    --color-swatch-check: var(--vu-space-2);
    --color-swatch-inset: var(--vu-border-width);
    --color-swatch-radius: var(--vu-radius-full);
    --color-swatch-color: transparent;
    --color-swatch-selected-ring: var(--color-swatch-color);
    /* Selected: the disc shrinks inside a ring that takes the full size. */
    --color-swatch-on-scale: 0.77;
    --color-swatch-hairline: color-mix(in oklab, currentColor 14%, transparent);
  }

  :host([size="sm"]) {
    --color-swatch-size: var(--vu-space-6);
    --color-swatch-check: var(--vu-space-1-5);
    --color-swatch-inset: var(--vu-border-width);
  }
  :host([size="md"]) {
    --color-swatch-size: var(--vu-space-8);
    --color-swatch-check: var(--vu-space-2);
    --color-swatch-inset: var(--vu-border-width);
  }
  :host([size="lg"]) {
    --color-swatch-size: var(--vu-space-9);
    --color-swatch-check: var(--vu-space-2);
    --color-swatch-inset: var(--vu-border-width-emphasis);
  }

  /* Swatch wells are rounded squares, never sharp. */
  :host([shape="square"]) {
    --color-swatch-radius: var(--vu-radius-sm);
  }
  :host([shape="circle"]) {
    --color-swatch-radius: var(--vu-radius-full);
  }

  /* Pickers that dim as a whole reset this on their swatches (no :host-context). */
  :host([disabled]) {
    opacity: var(--vu-opacity-disabled-control);
    cursor: var(--vu-cursor-disabled);
  }

  :host([disabled]) [part="base"] {
    cursor: var(--vu-cursor-disabled);
  }

  /* The focus ring is drawn on [part="base"]; the host never shows the UA outline. */
  :host(:focus-visible) {
    outline: none;
  }

  :host([readonly]) {
    cursor: default;
  }
  :host([readonly][selectable]) [part="base"] {
    cursor: default;
  }

  [part="base"] {
    appearance: none;
    -webkit-appearance: none;
    position: relative;
    inline-size: var(--color-swatch-size);
    block-size: var(--color-swatch-size);
    margin: 0;
    padding: 0;
    border: none;
    border-radius: var(--color-swatch-radius);
    background-color: var(--color-swatch-color);
    box-shadow:
      var(--color-swatch-focus-ring, 0 0 transparent),
      inset 0 0 0 var(--color-swatch-inset) var(--color-swatch-hairline),
      var(--color-swatch-lift, 0 0 transparent);
    cursor: default;
    color: inherit;
    font: inherit;
    /* The selected ring waits here: in expressive themes it starts under the edge and grows out. */
    outline: var(--vu-border-width-emphasis) solid transparent;
    outline-offset: calc(
      var(--vu-space-half) - var(--vu-motion-amount, 0) *
        (var(--vu-space-half) + 2 * var(--vu-border-width-emphasis))
    );
    transition:
      box-shadow var(--vu-duration-fast) var(--vu-ease-out-cubic),
      outline-color var(--vu-duration-fast) var(--vu-ease-out-cubic),
      outline-offset var(--vu-duration-exit) var(--vu-ease-out-cubic),
      var(--press-transition);
  }

  :host([checkerboard]) [part="base"] {
    background:
      linear-gradient(var(--color-swatch-color), var(--color-swatch-color)),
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
      var(--color-swatch-check) var(--color-swatch-check),
      var(--color-swatch-check) var(--color-swatch-check);
    background-position:
      0 0,
      0 0,
      calc(var(--color-swatch-check) / 2) calc(var(--color-swatch-check) / 2);
  }

  :host([selectable]) {
    cursor: pointer;
  }
  :host([selectable]) [part="base"] {
    cursor: pointer;
  }
  /* A swatch grows a little under the pointer; the chosen one stays. */
  @media (hover: hover) {
    ${unsafeCSS(INTERACTIVE)} [part="base"]:hover {
      scale: 1.1;
    }
    ${unsafeCSS(INTERACTIVE.replace(/\)$/, ":is([selected]))"))} [part="base"]:hover {
      scale: var(--color-swatch-on-scale);
    }
  }

  ${pressFeedback('[part="base"]', {
    mode: "scale",
    transition: false,
    active: `${INTERACTIVE} [part="base"]:active`,
    hover: `${INTERACTIVE} [part="base"]:hover`,
    lift: false,
  })}

  @media (prefers-reduced-motion: reduce) {
    ${unsafeCSS(INTERACTIVE)} [part="base"]:hover {
      translate: none;
    }
  }

  [part="base"]:focus-visible {
    outline: none;
  }

  :host([selectable]) [part="base"]:focus-visible,
  :host(:focus-visible) [part="base"] {
    --color-swatch-focus-ring: var(--vu-focus-ring);
  }

  /* Selected: a ring in the swatch's own colour, with a gap. */
  :host([selected]) {
    --press-scale: var(--color-swatch-on-scale);
  }
  :host([selected]) [part="base"] {
    scale: var(--color-swatch-on-scale);
    outline-width: calc(var(--vu-border-width-emphasis) / var(--color-swatch-on-scale));
    outline-offset: calc(
      (
          var(--color-swatch-size) * (1 - var(--color-swatch-on-scale)) /
            2 - var(--vu-border-width-emphasis)
        ) /
        var(--color-swatch-on-scale)
    );
    transition:
      box-shadow var(--vu-duration-fast) var(--vu-ease-out-cubic),
      outline-color var(--vu-duration-fast) var(--vu-ease-out-cubic),
      outline-offset var(--vu-duration-slow) var(--vu-ease-pop),
      var(--press-transition);
  }
  :host([selected]:not(:focus-visible)) [part="base"]:not(:focus-visible) {
    outline-color: var(--color-swatch-selected-ring);
  }
  /* A picker's own ring is travelling between two swatches. */
  :host([data-ring-away][data-ring-away]) [part="base"][part][part] {
    outline-color: transparent;
    transition: var(--press-transition);
  }
  /* The tick fades; in expressive themes it is also uncovered along its stroke. */
  [part="base"]::after {
    content: "";
    position: absolute;
    inset: 0;
    pointer-events: none;
    opacity: 0;
    clip-path: inset(0 calc(var(--vu-motion-amount, 0) * 100%) 0 0);
    transition:
      opacity var(--vu-duration-exit) var(--vu-ease-out-cubic),
      clip-path var(--vu-duration-exit) var(--vu-ease-out-cubic);
  }
  :host([selected]) [part="base"]::after {
    opacity: 1;
    clip-path: inset(0);
    transition:
      opacity var(--vu-duration-fast) var(--vu-ease-out-cubic),
      clip-path var(--vu-duration-slow) var(--vu-ease-in-out-cubic);
  }
  /* Arrow keys move the selection at once. */
  :host([selected]:focus-visible) [part="base"],
  :host([selected]:focus-visible) [part="base"]::after {
    transition: none;
  }
  :host([selected]) [part="base"]::after {
    /* White check on dark / saturated swatches, black on light ones (white, yellow, pastel). */
    background-color: var(--vu-white);
    background-color: oklch(from var(--color-swatch-color) clamp(0, (0.78 - l) * 1000, 1) 0 0);
    -webkit-mask-image: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='3.5' stroke-linecap='round' stroke-linejoin='round'><polyline points='5 12.5 10 17.5 19 7'/></svg>");
    mask-image: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='3.5' stroke-linecap='round' stroke-linejoin='round'><polyline points='5 12.5 10 17.5 19 7'/></svg>");
    -webkit-mask-repeat: no-repeat;
    mask-repeat: no-repeat;
    -webkit-mask-position: center;
    mask-position: center;
    -webkit-mask-size: 46% 46%;
    mask-size: 46% 46%;
  }

  @media (prefers-reduced-motion: reduce) {
    :host [part="base"],
    :host [part="base"]::after,
    :host([selected]) [part="base"],
    :host([selected]) [part="base"]::after {
      transition-duration: var(--vu-duration-instant);
    }
  }

  @media (prefers-contrast: more) {
    :host {
      --color-swatch-hairline: currentColor;
      --color-swatch-inset: var(--vu-border-width-emphasis);
    }
    :host([selected]:not(:focus-visible)) [part="base"]:not(:focus-visible) {
      outline-width: calc(var(--vu-border-width-emphasis) * 2);
    }
  }

  @media (prefers-reduced-transparency: reduce) {
    :host([disabled]) {
      opacity: 1;
      filter: grayscale(1);
    }
  }

  @media (forced-colors: active) {
    [part="base"] {
      forced-color-adjust: none;
      box-shadow: inset 0 0 0 1px CanvasText;
    }
    :host([selectable]) [part="base"]:focus-visible,
    :host(:focus-visible) [part="base"] {
      outline: var(--vu-border-width-emphasis) solid CanvasText;
      outline-offset: var(--vu-space-half);
    }
    :host([selected]:not(:focus-visible)) [part="base"]:not(:focus-visible) {
      outline: var(--vu-border-width-emphasis) solid Highlight;
      outline-offset: var(--vu-space-half);
    }
    :host([selected]) [part="base"]::after {
      background-color: Highlight;
      mix-blend-mode: normal;
    }
  }
`;
