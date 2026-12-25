import { css } from "lit";
import { directionHost } from "../internals/styles/direction.css.js";

export const scrollShadowStyles = css`
  ${directionHost}

  :host {
    position: relative;
    display: flex;
    flex-direction: column;
    box-sizing: border-box;
    min-inline-size: 0;
    min-block-size: 0;
    --scroll-shadow-pad: 0px;
  }

  :host([hidden]) {
    display: none !important;
  }

  [part="scroller"] {
    --_y: linear-gradient(
      to bottom,
      transparent,
      black var(--_top, 0px),
      black calc(100% - var(--_bottom, 0px)),
      transparent
    );
    --_x: linear-gradient(
      calc(var(--vu-dir) * 90deg),
      transparent,
      black var(--_start, 0px),
      black calc(100% - var(--_end, 0px)),
      transparent
    );
    flex: 1 1 auto;
    min-block-size: 0;
    overflow: auto;
    border-radius: inherit;
    outline: none;
    /* A mask, not a painted gradient, so the fade works on any background. */
    mask-image: var(--_y);
  }
  :host([orientation="horizontal"]) [part="scroller"] {
    mask-image: var(--_x);
  }
  :host([orientation="both"]) [part="scroller"] {
    mask-image: var(--_y), var(--_x);
    mask-composite: intersect;
  }

  :host([hidescrollbar]) [part="scroller"] {
    scrollbar-width: none;
  }
  :host([hidescrollbar]) [part="scroller"]::-webkit-scrollbar {
    display: none;
  }

  /* Grows with the content, so one resize observer sees every change. */
  [part="content"] {
    display: flow-root;
    box-sizing: border-box;
    padding: var(--scroll-shadow-pad);
  }
  :host(:is([orientation="horizontal"], [orientation="both"])) [part="content"] {
    inline-size: max-content;
    min-inline-size: 100%;
  }

  /* Outside the scroller: its mask would cut the ring. */
  .ring {
    position: absolute;
    inset: 0;
    border-radius: inherit;
    pointer-events: none;
  }
  [part="scroller"]:focus-visible + .ring {
    box-shadow: var(--vu-focus-ring);
  }

  @media (prefers-contrast: more) {
    :host [part="scroller"][part="scroller"] {
      mask-image: none;
    }
  }

  @media (forced-colors: active) {
    :host [part="scroller"][part="scroller"] {
      mask-image: none;
    }
    [part="scroller"]:focus-visible + .ring {
      outline: var(--vu-border-width-emphasis) solid CanvasText;
      box-shadow: none;
    }
  }
`;
