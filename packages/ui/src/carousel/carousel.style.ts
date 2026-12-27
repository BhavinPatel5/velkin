import { css } from "lit";
import { controlSizeMetricsTokens } from "../internals/styles/control-size-metrics.css.js";
import { directionHost, mirrorInRtl } from "../internals/styles/direction.css.js";
import { loaderTokens, spinnerArc } from "../internals/styles/loader.css.js";

export const carouselStyles = css`
  ${controlSizeMetricsTokens}
  ${directionHost}
  ${loaderTokens}

  :host {
    display: block;
    box-sizing: border-box;
    position: relative;
    font-family: var(--vu-font-sans);
    color: var(--vu-color-foreground);

    --carousel-gap: 0px;
    --carousel-duration: var(--vu-duration-slow);
    --carousel-easing: var(--vu-ease-out-fluid);
    --carousel-arrow-size: var(--vu-csm-action-min-block-size);
    /* Loading overlay = the shared spinner arc at the lg indicator size. */
    --carousel-spinner-size: var(--vu-indicator-size-lg);
    /* Page control: ~8px dots in the label colour, equidistant. */
    --carousel-dot-size: var(--vu-space-2);
    --carousel-dot-rest: color-mix(in oklab, currentColor 30%, transparent);
    --carousel-dot-hover: color-mix(in oklab, currentColor 50%, transparent);
    /* Arrows over media: simple chevron on a translucent circular material (overlay glass). */
    --carousel-arrow-bg: color-mix(
      in oklab,
      var(--vu-color-overlay) var(--vu-overlay-fill, 85%),
      transparent
    );
    --carousel-arrow-fg: var(--vu-color-overlay-foreground);
    --loader-size: var(--carousel-spinner-size);
    --loader-color: var(--vu-color-accent);

    --carousel-index: 0;
    --carousel-slides-per-view: 1;

    --carousel-slide-basis: max(
      0px,
      calc(
        (100% - (var(--carousel-slides-per-view) - 1) * var(--carousel-gap)) /
          var(--carousel-slides-per-view)
      )
    );
  }

  :host([gap="sm"]) {
    --carousel-gap: var(--vu-space-2);
  }
  :host([gap="md"]) {
    --carousel-gap: var(--vu-space-3);
  }
  :host([gap="lg"]) {
    --carousel-gap: var(--vu-space-5);
  }

  [part="base"] {
    position: relative;
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    grid-template-areas:
      "stage"
      "dots";
    inline-size: 100%;
    box-sizing: border-box;
  }
  :host([orientation="vertical"]) [part="base"] {
    block-size: 100%;
    min-block-size: 0;
    grid-template-rows: minmax(0, 1fr) auto;
  }

  [part="viewport"] {
    grid-area: stage;
    position: relative;
    overflow: hidden;
    inline-size: 100%;
    border-radius: inherit;
    touch-action: pan-y;
  }
  :host([orientation="vertical"]) [part="viewport"] {
    min-block-size: 0;
    display: flex;
    flex-direction: column;
    touch-action: pan-x;
  }

  [part="track"] {
    display: flex;
    flex-direction: row;
    gap: var(--carousel-gap);
    inline-size: 100%;
    /* A swipe sets the second pair, so that its speed carries on into the settle. */
    transition: transform var(--_settle-duration, var(--carousel-duration))
      var(--_settle-easing, var(--carousel-easing));
    will-change: transform;
    /* --vu-dir flips the travel in RTL, where the flex row starts at the inline-start (right). */
    transform: translateX(
      calc(
        -1 * var(--vu-dir) * var(--carousel-index) *
          (var(--carousel-slide-basis) + var(--carousel-gap))
      )
    );
  }
  :host([orientation="vertical"]) [part="track"] {
    flex-direction: column;
    flex: 1 1 auto;
    min-block-size: 0;
    transform: translateY(
      calc(-1 * var(--carousel-index) * (var(--carousel-slide-basis) + var(--carousel-gap)))
    );
  }

  :host([dragging]) [part="track"] {
    transition: none;
  }

  ::slotted(*) {
    flex: 0 0 var(--carousel-slide-basis);
    min-inline-size: 0;
    box-sizing: border-box;
  }
  :host([orientation="vertical"]) ::slotted(*) {
    flex: 0 0 var(--carousel-slide-basis);
    min-block-size: 0;
  }

  /* Arrows share the stage grid area so focus rings sit outside overflow:hidden viewport. */
  [part="prev"],
  [part="next"],
  [part="rotation"] {
    grid-area: stage;
    z-index: 1;
    align-self: center;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    inline-size: var(--carousel-arrow-size);
    block-size: var(--carousel-arrow-size);
    margin-inline: 0;
    padding: 0;
    border: var(--vu-border-width) solid var(--vu-color-overlay-edge);
    border-radius: var(--vu-radius-full);
    background-color: var(--carousel-arrow-bg);
    -webkit-backdrop-filter: var(--vu-overlay-backdrop-filter);
    backdrop-filter: var(--vu-overlay-backdrop-filter);
    color: var(--carousel-arrow-fg);
    box-shadow: var(--vu-shadow-2);
    cursor: pointer;
    font: inherit;
    transition:
      background-color var(--vu-duration-normal) var(--vu-ease-out-cubic),
      box-shadow var(--vu-duration-normal) var(--vu-ease-out-cubic),
      opacity var(--vu-duration-fast) var(--vu-ease-out-cubic);
  }
  /* Rotation (pause/play) control — first in DOM order, pinned to the stage's top-end corner. */
  [part="rotation"] {
    align-self: start;
    justify-self: end;
    margin: var(--vu-space-2-5);
  }

  /* Directional chevrons point the other way in RTL. */
  ${mirrorInRtl('[part="prev"] > slot > vu-icon, [part="next"] > slot > vu-icon')}

  [part="prev"] {
    justify-self: start;
    margin-inline-start: var(--vu-space-2-5);
  }
  [part="next"] {
    justify-self: end;
    margin-inline-end: var(--vu-space-2-5);
  }
  :host([orientation="vertical"]) [part="prev"] {
    align-self: start;
    justify-self: center;
    margin-block-start: var(--vu-space-2-5);
    margin-inline-start: 0;
  }
  :host([orientation="vertical"]) [part="next"] {
    align-self: end;
    justify-self: center;
    margin-block-end: var(--vu-space-2-5);
    margin-inline-end: 0;
  }

  @media (hover: hover) {
    [part="prev"]:hover:not(:is([disabled], [aria-disabled="true"])),
    [part="next"]:hover:not(:is([disabled], [aria-disabled="true"])),
    [part="rotation"]:hover {
      background-color: var(--vu-color-overlay-hover);
    }
  }
  [part="prev"]:active:not(:is([disabled], [aria-disabled="true"])),
  [part="next"]:active:not(:is([disabled], [aria-disabled="true"])),
  [part="rotation"]:active {
    background-color: var(--vu-color-overlay-hover);
    background-image: linear-gradient(var(--vu-color-active-tint), var(--vu-color-active-tint));
  }
  [part="viewport"]:focus-visible {
    outline: none;
    box-shadow: var(--vu-focus-ring);
  }
  [part="prev"]:focus-visible,
  [part="next"]:focus-visible,
  [part="rotation"]:focus-visible {
    outline: none;
    box-shadow: var(--vu-focus-ring), var(--vu-shadow-2);
  }
  :is([part="prev"], [part="next"]):is([disabled], [aria-disabled="true"]) {
    opacity: var(--vu-opacity-disabled-control);
    cursor: var(--vu-cursor-disabled);
  }

  [part="dots"] {
    grid-area: dots;
    position: relative;
    display: flex;
    flex-flow: row wrap;
    justify-content: center;
    align-items: center;
    /* Buttons are 24px targets (WCAG 2.5.8), so they touch; the 8px dots stay equidistant. */
    gap: 0;
    margin-block-start: var(--vu-space-2);
  }
  /* Absolutely positioned grid children use their grid area as the containing block: place the
     column in the stage area so 50% centres it on the slides (the empty dots row is 0px tall). */
  :host([orientation="vertical"]) [part="dots"] {
    grid-area: stage;
    position: absolute;
    inset-block-start: 50%;
    inset-inline-end: var(--vu-space-2-5);
    transform: translateY(-50%);
    flex-direction: column;
    margin-block-start: 0;
  }

  /* WCAG 2.5.8: the button is a 24px target; the visual dot is its ::before. */
  [part~="dot"] {
    appearance: none;
    -webkit-appearance: none;
    display: inline-grid;
    place-items: center;
    margin: 0;
    padding: 0;
    inline-size: var(--vu-target-min);
    block-size: var(--vu-target-min);
    flex: 0 0 auto;
    border: none;
    border-radius: var(--vu-radius-full);
    background: transparent;
    color: inherit;
    cursor: pointer;
  }
  [part~="dot"]::before {
    content: "";
    inline-size: var(--carousel-dot-size);
    block-size: var(--carousel-dot-size);
    border-radius: var(--vu-radius-full);
    background-color: var(--carousel-dot-rest);
    transition: background-color var(--vu-duration-normal) var(--vu-ease-out-cubic);
  }
  /* Page control: the current page is a solid dot in the label colour (not tinted), same size. */
  [part~="dot-active"]::before {
    background-color: currentColor;
  }
  @media (hover: hover) {
    [part~="dot"]:hover::before {
      background-color: var(--carousel-dot-hover);
    }
    [part~="dot-active"]:hover::before {
      background-color: currentColor;
    }
  }
  [part~="dot"]:focus-visible {
    outline: none;
    box-shadow: var(--vu-focus-ring);
  }
  /* Shown in place of the active dot while it stretches towards another one. */
  .dot-mark {
    position: absolute;
    inset: 0;
    visibility: hidden;
    background: currentColor;
    pointer-events: none;
  }
  @media not (forced-colors: active) {
    [part="dots"][data-stretching] > .dot-mark {
      visibility: visible;
    }
    [part="dots"][data-stretching] > [part~="dot"]::before {
      transition: none;
    }
    [part="dots"][data-stretching] > [part~="dot-active"]::before {
      background-color: var(--carousel-dot-rest);
    }
  }

  [part="live"] {
    grid-area: stage;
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

  [part="loading"] {
    position: absolute;
    inset: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    background: color-mix(in oklab, var(--vu-color-surface) 75%, transparent);
    /* Above the arrows (z 1), which follow it in DOM order. */
    z-index: calc(var(--vu-z-raised) + 1);
    border-radius: inherit;
  }
  /* Same arc, stroke, period, PRM and forced-colours behaviour as vu-spinner. */
  ${spinnerArc('[part="spinner"]')}
  [part="spinner"] {
    --loader-track-color: color-mix(in oklab, var(--vu-color-foreground) 18%, transparent);
  }

  @media (prefers-reduced-motion: reduce) {
    [part="track"],
    [part="prev"],
    [part="next"],
    [part="rotation"],
    [part~="dot"]::before {
      transition: none;
    }
  }

  @media (prefers-contrast: more) {
    [part="prev"],
    [part="next"] {
      border-width: var(--vu-border-width-emphasis);
    }
    [part~="dot"]::before {
      outline: var(--vu-border-width-emphasis) solid currentColor;
      outline-offset: var(--vu-space-half);
    }
    [part="viewport"]:focus-visible,
    [part~="dot"]:focus-visible,
    [part="prev"]:focus-visible,
    [part="next"]:focus-visible,
    [part="rotation"]:focus-visible {
      box-shadow: none;
      outline: calc(var(--vu-border-width-emphasis) * 2) solid var(--vu-color-focus);
      outline-offset: var(--vu-space-half);
    }
  }

  @media (prefers-reduced-transparency: reduce) {
    [part="loading"] {
      background: var(--vu-color-surface);
    }
    [part="prev"],
    [part="next"],
    [part="rotation"] {
      background-color: var(--vu-color-overlay);
      -webkit-backdrop-filter: none;
      backdrop-filter: none;
    }
    [part~="dot"]::before {
      background-color: var(--vu-color-surface-tertiary);
    }
    [part~="dot-active"]::before {
      background-color: currentColor;
    }
  }

  @media (forced-colors: active) {
    [part="prev"],
    [part="next"],
    [part="rotation"] {
      border: var(--vu-border-width-emphasis) solid CanvasText;
      background: Canvas;
      color: CanvasText;
      box-shadow: none;
      forced-color-adjust: none;
    }
    [part="viewport"]:focus-visible,
    [part="prev"]:focus-visible,
    [part="next"]:focus-visible,
    [part="rotation"]:focus-visible {
      outline: var(--vu-border-width-emphasis) solid Highlight;
      outline-offset: var(--vu-space-half);
      box-shadow: none;
    }
    :is([part="prev"], [part="next"]):is([disabled], [aria-disabled="true"]) {
      color: GrayText;
      border-color: GrayText;
    }
    [part~="dot"]::before {
      forced-color-adjust: none;
      background: Canvas;
      outline: var(--vu-border-width-emphasis) solid CanvasText;
      outline-offset: 0;
    }
    [part~="dot-active"]::before {
      background: Highlight;
      outline-color: Highlight;
    }
    [part~="dot"]:focus-visible {
      outline: var(--vu-border-width-emphasis) solid Highlight;
      outline-offset: 0;
      box-shadow: none;
    }
  }
`;
