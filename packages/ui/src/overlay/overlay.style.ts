import { css } from "lit";

export const overlayStyles = css`
  :host {
    display: block;
    box-sizing: border-box;
    pointer-events: none;
    font-family: var(--vu-font-sans);
    -webkit-tap-highlight-color: transparent;
    position: fixed;
    inset: 0;
    z-index: var(--overlay-z);

    --overlay-backdrop-color: var(--vu-color-backdrop);
    /* Slotted cards stay bright over the scrim, whatever the glass fill (as vu-dialog). */
    --vu-surface-fill: 96%;
    /* Modal tier: above app chrome (--vu-z-chrome), below toasts and tooltips. */
    --overlay-z: var(--vu-z-modal);
  }

  :host([open]) {
    pointer-events: auto;
  }

  /* Exit: --vu-duration-exit + exit easing (faster than enter). The open state below swaps in the
     enter timing, so each direction uses its own curve. */
  [part="backdrop"] {
    position: absolute;
    inset: 0;
    background: var(--overlay-backdrop-color);
    opacity: 0;
    transition: opacity var(--vu-duration-exit) var(--vu-ease-in-out-cubic);
  }

  :host([open]) [part="backdrop"] {
    opacity: 1;
    transition: opacity var(--vu-duration-normal) var(--vu-ease-out-fluid);
  }

  [part="content"] {
    position: absolute;
    inset: 0;
    z-index: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    box-sizing: border-box;
    padding: var(--vu-space-4);
    pointer-events: none;
    opacity: 0;
    transition: opacity var(--vu-duration-exit) var(--vu-ease-in-out-cubic);
    /* Focus fallback for empty panels — never paint a browser ring on the centering frame. */
    outline: none;
  }

  [part="content"]:focus,
  [part="content"]:focus-visible {
    outline: none;
  }

  :host([open]) [part="content"] {
    opacity: 1;
    transition: opacity var(--vu-duration-normal) var(--vu-ease-out-fluid);
  }

  ::slotted(*) {
    pointer-events: auto;
  }

  @media (prefers-reduced-motion: reduce) {
    [part="backdrop"],
    [part="content"],
    :host([open]) [part="backdrop"],
    :host([open]) [part="content"] {
      transition-duration: var(--vu-duration-instant);
    }
  }

  @media (prefers-contrast: more) {
    [part="backdrop"] {
      outline: var(--vu-border-width-emphasis) solid transparent;
    }
  }

  @media (prefers-reduced-transparency: reduce) {
    :host {
      --vu-surface-fill: 100%;
    }
    [part="backdrop"] {
      background: color-mix(in oklab, var(--overlay-backdrop-color) 95%, CanvasText 5%);
    }
  }

  @media (forced-colors: active) {
    :host([open]) [part="backdrop"] {
      forced-color-adjust: none;
      background: Canvas;
      opacity: 0.85;
    }
  }
`;
