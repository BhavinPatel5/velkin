import { css } from "lit";

/*
 * Swap: the regions cross-fade in the same place. The incoming one takes its room at once; the
 * outgoing one lies over it ([data-fading]) until it has faded. Both are transitions, so a quick
 * toggle turns around from where it is. Only after first paint (.swapped), never on page load.
 */
export const skeletonLoaderStyles = css`
  :host {
    display: block;
    box-sizing: border-box;
    inline-size: 100%;
    -webkit-tap-highlight-color: transparent;
  }

  [part="placeholder"][hidden],
  [part="content"][hidden] {
    display: none;
  }

  .swapped > [part="placeholder"]:not([hidden]),
  .swapped > [part="content"]:not([hidden]) {
    transition: opacity var(--vu-duration-normal) var(--vu-ease-out-cubic);
  }
  @starting-style {
    .swapped > [part="placeholder"]:not([hidden]),
    .swapped > [part="content"]:not([hidden]) {
      opacity: 0;
    }
  }
  [data-fading] {
    position: relative;
  }
  [data-fading] > [part][hidden] {
    display: block;
    position: absolute;
    inset-block-start: 0;
    inset-inline: 0;
    opacity: 0;
    pointer-events: none;
    transition: opacity var(--vu-duration-exit) var(--vu-ease-in-out-cubic);
  }

  @media (prefers-reduced-motion: reduce) {
    .swapped > [part="placeholder"]:not([hidden]),
    .swapped > [part="content"]:not([hidden]),
    [data-fading] > [part][hidden] {
      transition: none;
    }
  }

  @media (prefers-contrast: more) {
    [part="placeholder"] {
      outline: var(--vu-border-width-emphasis) solid transparent;
    }
  }

  /* Only the placeholder is framed in HCM; loaded content keeps the author's own box. */
  @media (forced-colors: active) {
    [part="placeholder"] {
      border: var(--vu-border-width-emphasis) solid CanvasText;
    }
  }
`;
