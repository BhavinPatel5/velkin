import { css } from "lit";
import { overlaySurfaceGuard } from "../internals/styles/overlay-surface-guard.css.js";
import {
  glassOverlayHost,
  glassReducedTransparency,
} from "../internals/styles/glass-surface.css.js";
import { menuOverlayCohesionHost } from "../internals/styles/menu-overlay-cohesion.css.js";
import { overlaySurfaceTokens } from "../internals/styles/overlay-surface.css.js";

/*
 * The host is the positioned top-layer surface, so the overlaySurface() painter (which targets
 * inner selectors) cannot be used; the host paints from the same module knobs instead.
 */
export const popoverStyles = css`
  ${overlaySurfaceGuard}
  ${glassOverlayHost}
  ${glassReducedTransparency}
  ${overlaySurfaceTokens}

  :host {
    ${menuOverlayCohesionHost}
    --overlay-surface-bg: var(--menu-overlay-bg);
    --overlay-surface-fg: var(--menu-overlay-fg);
    --overlay-surface-border: var(--menu-overlay-border);
    --overlay-surface-shadow: var(--menu-overlay-shadow);
    --overlay-surface-radius: var(--menu-overlay-radius);
    --overlay-surface-backdrop-filter: var(--menu-overlay-backdrop-filter);
    /* Same inset as menu panels so slotted content lines up across popovers; 0 opts out. */
    --popover-padding: var(--overlay-surface-pad);

    position: fixed;
    left: var(--popover-left, 0);
    top: var(--popover-top, 0);
    /* The UA popover style sets every inset to 0; with left + a max-content width an RTL
       document drops left (over-constrained) and pins the panel to the right edge. */
    right: auto;
    bottom: auto;
    inline-size: var(--popover-width, max-content);
    margin: 0;
    z-index: var(--vu-z-popover);
    box-sizing: border-box;
    padding: var(--popover-padding);
    overflow: visible;
    text-align: start;
    /* Visible stroke like Role E fields — white overlay on white page needs an edge. */
    border: var(--overlay-surface-border);
    border-radius: var(--overlay-surface-radius);
    background: var(--overlay-surface-bg);
    color: var(--overlay-surface-fg);
    box-shadow: var(--overlay-surface-shadow);
    /* Blur must live on the top-layer host — nested backdrop-filter cannot sample the page behind. */
    backdrop-filter: var(--overlay-surface-backdrop-filter);
    -webkit-backdrop-filter: var(--overlay-surface-backdrop-filter);
  }

  /* The host is a focus fallback: keep rings on slotted controls, not the sheet. */
  :host(:focus),
  :host(:focus-visible) {
    outline: none;
  }

  @media (prefers-reduced-transparency: reduce) {
    :host {
      backdrop-filter: none;
      -webkit-backdrop-filter: none;
    }
  }

  @media (forced-colors: active) {
    :host {
      border: var(--vu-border-width-emphasis) solid CanvasText;
      background: Canvas;
      color: CanvasText;
      box-shadow: none;
    }
  }
`;
