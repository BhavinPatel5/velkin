import { css } from "lit";

/*
 * Swap: the outgoing region leaves at once (display: none, so no stale height lingers) and
 * the incoming region fades in. The fade is a keyframe that runs when the region becomes
 * rendered; it only plays for a swap after first paint (`.swapped`), never on page load.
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
    animation: vu-skeleton-loader-in var(--vu-duration-normal) var(--vu-ease-out-fluid) both;
  }

  @keyframes vu-skeleton-loader-in {
    from {
      opacity: 0;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .swapped > [part="placeholder"]:not([hidden]),
    .swapped > [part="content"]:not([hidden]) {
      animation: none;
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
