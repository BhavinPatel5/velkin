import { css } from "lit";
import { fieldValidationStyles } from "../internals/form/field-validation.style.js";
import { controlSizeMetricsTokens } from "../internals/styles/control-size-metrics.css.js";
import { forcedColorsFocusRing } from "../internals/styles/forced-colors.css.js";

export const wheelPickerStyles = css`
  ${fieldValidationStyles}
  ${controlSizeMetricsTokens}

  :host {
    display: inline-block;
    box-sizing: border-box;
    min-inline-size: 4rem;
    max-inline-size: 100%;
    font-family: var(--vu-font-sans);
    font-size: var(--vu-csm-field-font-size);
    color: var(--vu-color-foreground);
    --wheel-picker-item-height: var(--vu-csm-field-min-block-size);
    --wheel-picker-font-size: var(--vu-font-size-lg);
    --wheel-picker-band: var(--vu-color-fill-secondary);
    --wheel-picker-band-radius-start: calc(var(--vu-radius) * 0.8);
    --wheel-picker-band-radius-end: calc(var(--vu-radius) * 0.8);
  }

  :host([hidden]) {
    display: none !important;
  }

  :host([size="sm"]) {
    --wheel-picker-font-size: var(--vu-font-size-md);
  }
  :host([size="lg"]) {
    --wheel-picker-font-size: var(--vu-font-size-xl);
  }

  .wheel-label {
    margin-block-end: var(--vu-space-1);
    font-weight: var(--vu-font-weight-semibold);
    line-height: var(--vu-line-height-snug);
  }
  .wheel-label[aria-hidden="true"] {
    display: none;
  }
  :host([validationactive][showerrors]:is(:invalid, [invalid])) .wheel-label {
    color: var(--field-error-fg);
  }

  [part="base"] {
    position: relative;
    block-size: calc(var(--wheel-picker-item-height) * var(--_rows));
  }
  :host([disabled]) [part="base"] {
    opacity: var(--vu-opacity-disabled-control);
  }

  /* Behind the list, so it tints the centred option and never covers it. */
  [part="band"] {
    position: absolute;
    inset-inline: 0;
    inset-block-start: calc((100% - var(--wheel-picker-item-height)) / 2);
    block-size: var(--wheel-picker-item-height);
    border-start-start-radius: var(--wheel-picker-band-radius-start);
    border-end-start-radius: var(--wheel-picker-band-radius-start);
    border-start-end-radius: var(--wheel-picker-band-radius-end);
    border-end-end-radius: var(--wheel-picker-band-radius-end);
    background: var(--wheel-picker-band);
    pointer-events: none;
  }
  [part="list"] {
    position: relative;
    block-size: 100%;
    overflow-x: hidden;
    overflow-y: auto;
    overscroll-behavior: contain;
    scroll-snap-type: y mandatory;
    scrollbar-width: none;
    outline: none;
    user-select: none;
    -webkit-user-select: none;
    mask-image: linear-gradient(
      to bottom,
      transparent 0%,
      rgb(0 0 0 / 35%) 20%,
      black 42%,
      black 58%,
      rgb(0 0 0 / 35%) 80%,
      transparent 100%
    );
  }
  [part="list"]::-webkit-scrollbar {
    display: none;
  }
  /* Dragged with the mouse, or gliding to rest after it. */
  [part="list"].free {
    scroll-snap-type: none;
  }
  [part="list"].locked {
    overflow-y: hidden;
  }

  .pad {
    block-size: calc(var(--wheel-picker-item-height) * (var(--_rows) - 1) / 2);
  }

  [part="item"] {
    box-sizing: border-box;
    block-size: var(--wheel-picker-item-height);
    padding-inline: var(--vu-space-1);
    border-radius: var(--vu-radius-sm);
    font-size: var(--wheel-picker-font-size);
    font-variant-numeric: tabular-nums;
    line-height: var(--wheel-picker-item-height);
    text-align: center;
    white-space: nowrap;
    scroll-snap-align: center;
    cursor: pointer;
    transition: background-color var(--vu-duration-fast) var(--vu-ease-out-cubic);
    -webkit-tap-highlight-color: transparent;
  }
  .face {
    display: block;
    overflow: hidden;
    text-overflow: ellipsis;
    /* A long Latin name in an RTL page loses its end, not its start. */
    unicode-bidi: plaintext;
  }
  /* Expressive motion: the text lies on a drum that turns with the scroll position. Only the text
     moves, because the wheel finds its centred row by the boxes around it. */
  @supports (animation-timeline: view()) {
    @media (prefers-reduced-motion: no-preference) {
      .face {
        --_turn: calc(67.5deg * var(--vu-motion-amount, 0));
        --_pull: calc(
          (var(--_rows) + 1) / 2 * var(--wheel-picker-item-height) * var(--vu-motion-amount, 0)
        );
        --_depth: perspective(calc(var(--wheel-picker-item-height) * 8));
        animation: wheel-turn var(--vu-ease-linear) both;
        animation-timeline: view(block);
      }
    }
  }
  /* A row's way through the wheel: from under it, over the centre (50%), to above it. */
  @keyframes wheel-turn {
    0% {
      transform: translateY(calc(var(--_pull) * -0.216)) var(--_depth)
        rotateX(calc(var(--_turn) * -1));
    }
    12.5% {
      transform: translateY(calc(var(--_pull) * -0.094)) var(--_depth)
        rotateX(calc(var(--_turn) * -0.75));
    }
    25% {
      transform: translateY(calc(var(--_pull) * -0.028)) var(--_depth)
        rotateX(calc(var(--_turn) * -0.5));
    }
    40% {
      transform: translateY(0) var(--_depth) rotateX(calc(var(--_turn) * -0.2));
      scale: 1;
    }
    50% {
      transform: translateY(0) var(--_depth) rotateX(0deg);
      scale: calc(1 + 0.12 * var(--vu-motion-amount, 0));
    }
    60% {
      transform: translateY(0) var(--_depth) rotateX(calc(var(--_turn) * 0.2));
      scale: 1;
    }
    75% {
      transform: translateY(calc(var(--_pull) * 0.028)) var(--_depth)
        rotateX(calc(var(--_turn) * 0.5));
    }
    87.5% {
      transform: translateY(calc(var(--_pull) * 0.094)) var(--_depth)
        rotateX(calc(var(--_turn) * 0.75));
    }
    100% {
      transform: translateY(calc(var(--_pull) * 0.216)) var(--_depth) rotateX(var(--_turn));
    }
  }
  :is(.locked, .free) [part="item"] {
    cursor: inherit;
  }
  :host([disabled]) [part="list"] {
    cursor: var(--vu-cursor-disabled);
  }
  [part="item"].off {
    color: var(--vu-color-muted);
    text-decoration: line-through;
    cursor: var(--vu-cursor-disabled);
  }

  @media (hover: hover) {
    [part="list"]:not(.locked, .free) [part="item"]:hover:not(.off, .selected) {
      background: var(--vu-color-hover-tint);
    }
  }
  [part="list"]:not(.locked) [part="item"]:active:not(.off, .selected) {
    background: var(--vu-color-active-tint);
  }

  .focus {
    position: absolute;
    inset-inline: 0;
    inset-block-start: calc((100% - var(--wheel-picker-item-height)) / 2);
    block-size: var(--wheel-picker-item-height);
    border-radius: calc(var(--vu-radius) * 0.8);
    pointer-events: none;
  }
  [part="list"]:focus-visible ~ .focus {
    box-shadow: var(--vu-focus-ring-inset);
  }
  :host([validationactive][showerrors]:is(:invalid, [invalid])) [part="band"] {
    outline: var(--vu-border-width) solid var(--field-error-fg);
    outline-offset: calc(-1 * var(--vu-border-width));
  }

  @media (prefers-reduced-motion: reduce) {
    [part="item"] {
      transition-duration: var(--vu-duration-instant);
    }
  }

  @media (prefers-contrast: more) {
    [part="list"] {
      mask-image: none;
    }
    [part="band"] {
      outline: var(--vu-border-width-emphasis) solid var(--vu-color-control-border);
      outline-offset: calc(-1 * var(--vu-border-width-emphasis));
    }
  }

  @media (forced-colors: active) {
    [part="list"] {
      mask-image: none;
    }
    [part="band"] {
      outline: var(--vu-border-width-emphasis) solid Highlight;
      outline-offset: calc(-1 * var(--vu-border-width-emphasis));
    }
    [part="item"].off,
    :host([disabled]) [part="item"] {
      color: GrayText;
    }
  }
  ${forcedColorsFocusRing('[part="list"]:focus-visible ~ .focus', "var(--vu-border-width)")}
`;
