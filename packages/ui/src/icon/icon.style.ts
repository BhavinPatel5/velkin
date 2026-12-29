import { css } from "lit";
import { directionHost } from "../internals/styles/direction.css.js";

export const iconStyles = css`
  ${directionHost}

  /* Directional glyph (set from the icon name): points along the reading direction. A component
     that sets its own 'scale' on the icon overrides this (one flip, never two). */
  :host([data-rtl-mirror]) {
    scale: var(--vu-dir, 1) 1;
  }

  :host {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    /* In a line of text: the middle of the icon on the middle of the capitals ('middle' uses the
       small letters and sits too low). No effect in a flex or grid row. */
    vertical-align: -0.15em;
    line-height: 0;
  }

  /* Icon box = 1em square: size with font-size, colour with CSS color (currentColor). */
  [part="icon"] {
    inline-size: 1em;
    block-size: 1em;
    display: flex;
    align-items: center;
    justify-content: center;
    line-height: 1;
  }

  [part="icon"] svg {
    display: block;
    width: 100%;
    height: 100%;
    flex-shrink: 0;
  }

  ::slotted(svg) {
    display: block;
    width: 100%;
    height: 100%;
    flex-shrink: 0;
    fill: currentColor;
  }

  .iconify {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 100%;
    height: 100%;
  }

  .iconify[hidden] {
    display: none;
  }

  .iconify svg {
    display: block;
    width: 100%;
    height: 100%;
    flex-shrink: 0;
  }

  slot[hidden] {
    display: none;
  }

  @media (prefers-reduced-motion: reduce) {
    [part="icon"] {
      transition: none;
    }
  }

  @media (prefers-contrast: more) {
    :host {
      color: var(--vu-color-foreground, currentColor);
    }
  }

  @media (forced-colors: active) {
    :host {
      forced-color-adjust: auto;
      color: CanvasText;
    }

    ::slotted(svg),
    .iconify svg {
      fill: CanvasText;
    }
  }
`;
