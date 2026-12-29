import { css } from "lit";
import { overlaySurfaceGuard } from "../internals/styles/overlay-surface-guard.css.js";
import {
  glassOverlayHost,
  glassReducedTransparency,
} from "../internals/styles/glass-surface.css.js";
import { overlaySurface, overlaySurfaceTokens } from "../internals/styles/overlay-surface.css.js";

export const hoverCardStyles = css`
  ${overlaySurfaceGuard}
  ${glassOverlayHost}
  ${glassReducedTransparency}
  ${overlaySurfaceTokens}

  :host {
    /* Inline, so a link in a sentence keeps wrapping with its text. */
    display: inline;
    --hover-card-width: 20rem;
    --hover-card-padding: var(--vu-space-4);
    --hover-card-gap: 8px;
    --hover-card-left: 0px;
    --hover-card-top: 0px;
    --overlay-surface-pad: var(--hover-card-padding);
    --overlay-surface-radius: var(--vu-radius-xl);
  }

  :host([hidden]) {
    display: none !important;
  }

  [part="surface"] {
    position: fixed;
    z-index: var(--vu-z-popover);
    left: var(--hover-card-left);
    top: var(--hover-card-top);
    /* The UA popover style sets every inset to 0, which pins an RTL panel to the right edge. */
    right: auto;
    bottom: auto;
    inline-size: var(--hover-card-width);
    margin: 0;
    padding: 0;
    border: 0;
    background: transparent;
    overflow: visible;
  }

  /* Fills the gap to the trigger, so the pointer never leaves on its way to the card. */
  [part="surface"]::before {
    content: "";
    position: absolute;
  }
  [part="surface"]:is([data-side="top"], [data-side="bottom"])::before {
    inset-inline: 0;
    block-size: var(--hover-card-gap);
  }
  [part="surface"][data-side="top"]::before {
    top: 100%;
  }
  [part="surface"][data-side="bottom"]::before {
    bottom: 100%;
  }
  [part="surface"]:is([data-side="left"], [data-side="right"])::before {
    inset-block: 0;
    inline-size: var(--hover-card-gap);
  }
  [part="surface"][data-side="left"]::before {
    left: 100%;
  }
  [part="surface"][data-side="right"]::before {
    right: 100%;
  }

  ${overlaySurface('[part="card"]')}

  [part="card"] {
    max-block-size: calc(100vh - var(--vu-space-4));
    max-block-size: calc(100dvh - var(--vu-space-4));
    overflow: auto;
    overscroll-behavior: contain;
    /* The card reads as its own surface whatever text its trigger sits in. */
    font: var(--vu-text-body-sm);
    letter-spacing: normal;
    text-align: start;
    text-transform: none;
    white-space: normal;
    cursor: auto;
  }
`;
