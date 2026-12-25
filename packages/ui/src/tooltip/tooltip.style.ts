import { css } from "lit";
import { overlaySurfaceGuard } from "../internals/styles/overlay-surface-guard.css.js";
import {
  glassOverlayHost,
  glassReducedTransparency,
} from "../internals/styles/glass-surface.css.js";
import {
  overlaySurface,
  overlaySurfaceTokens,
} from "../internals/styles/overlay-surface.css.js";

export const tooltipStyles = css`
  ${overlaySurfaceGuard}
  ${glassOverlayHost}
  ${glassReducedTransparency}
  ${overlaySurfaceTokens}

  :host {
    /* Help tag: a small panel whose corner scales with its size (~6px at md), not the
       large overlay radius, which turned a one-line tag into a capsule. */
    --tooltip-radius: calc(var(--vu-radius) * 0.6);
    display: inline-block;
    position: relative;
    font-family: var(--vu-font-sans);
    -webkit-tap-highlight-color: transparent;

    --tooltip-panel-bg: var(--vu-color-overlay);
    --tooltip-panel-fg: var(--vu-color-overlay-foreground);
    /* Same hairline overlay edge as menus; the shadow carries separation. */
    --tooltip-border-color: var(--vu-color-overlay-edge);
    /* Help tags carry a subtle shadow, lighter than menus / popovers. */
    --tooltip-shadow: var(--vu-shadow-2);
    /* Arrow silhouette shadow: shadow palette only (rule 30 — never tint with the foreground). */
    /* Same weight as the arrowless bubble's shadow (a 12px blur read as a halo around the tag). */
    --tooltip-drop-shadow: 0 var(--vu-space-half) var(--vu-space-1-5) var(--vu-shadow-key);
    --tooltip-pad-block: var(--vu-space-1);
    --tooltip-pad-inline: var(--vu-space-2);
    --tooltip-font-size: var(--vu-font-size-xs);
    --tooltip-max-width: calc(var(--vu-spacing) * 75);
    --tooltip-fill: var(--vu-overlay-fill);
    --tooltip-arrow-box: var(--vu-space-2);
    --tooltip-arrow-inset: var(--vu-border-width);
    --tooltip-arrow-edge-pad: var(--vu-space-4);
    --tooltip-left: 0px;
    --tooltip-top: 0px;
    --tooltip-width: max-content;

    /* Role C′ overlay surface (shared module) for the bubble. */
    --overlay-surface-bg: color-mix(
      in oklab,
      var(--tooltip-panel-bg) var(--tooltip-fill),
      transparent
    );
    --overlay-surface-fg: var(--tooltip-panel-fg);
    --overlay-surface-border: var(--vu-border-width) solid var(--tooltip-border-color);
    --overlay-surface-shadow: var(--tooltip-shadow);
    --overlay-surface-radius: var(--tooltip-radius);
    --overlay-surface-pad: var(--tooltip-pad-block) var(--tooltip-pad-inline);
  }

  :host([block]) {
    display: block;
    inline-size: 100%;
  }

  :host([size="sm"]) {
    --tooltip-pad-block: var(--vu-space-half);
    --tooltip-pad-inline: var(--vu-space-1-5);
    --tooltip-font-size: var(--vu-font-size-2xs);
    --tooltip-arrow-box: var(--vu-space-1-5);
    --tooltip-radius: var(--vu-radius-sm);
  }

  :host([size="lg"]) {
    --tooltip-pad-block: var(--vu-space-1-5);
    --tooltip-pad-inline: var(--vu-space-2-5);
    --tooltip-font-size: var(--vu-font-size-sm);
    --tooltip-arrow-box: var(--vu-space-2-5);
    --tooltip-radius: calc(var(--vu-radius) * 0.8);
  }

  [part="trigger"] {
    display: inline-flex;
    max-inline-size: 100%;
  }

  :host([block]) [part="trigger"] {
    display: block;
    inline-size: 100%;
  }

  [part="surface"] {
    position: fixed;
    z-index: var(--vu-z-tooltip);
    margin: 0;
    padding: 0;
    border: none;
    background: transparent;
    overflow: visible;
    pointer-events: none;
    left: var(--tooltip-left);
    top: var(--tooltip-top);
    /* The UA popover style sets every inset to 0; with left + a max-content width an RTL
       document drops left (over-constrained) and pins the panel to the right edge. */
    right: auto;
    bottom: auto;
    width: var(--tooltip-width);
    transition: none;
  }

  /* WCAG 1.4.13 hoverable: the pointer can move onto an open bubble (to read or magnify it)
     without dismissing it. "interactive" additionally keeps focus moves into the bubble open. */
  [part="surface"]:popover-open {
    pointer-events: auto;
  }

  ${overlaySurface('[part="content"]')}

  [part="content"] {
    position: relative;
    font-size: var(--tooltip-font-size);
    /* Help-tag text is regular weight whatever the trigger's weight (it would inherit it). */
    font-weight: var(--vu-font-weight-normal);
    line-height: var(--vu-line-height-snug);
    inline-size: max-content;
    max-inline-size: var(--tooltip-max-width);
    word-wrap: break-word;
    /* A help tag reads from the start edge; never inherit the trigger's centring. */
    text-align: start;
    overflow: visible;
  }

  /* drop-shadow follows the bubble + rotated arrow as one silhouette */
  :host([arrow]) [part="content"] {
    box-shadow: none;
    filter: drop-shadow(var(--tooltip-drop-shadow));
  }

  [part="content"]::before {
    content: "";
    position: absolute;
    box-sizing: border-box;
    inline-size: var(--tooltip-arrow-box);
    block-size: var(--tooltip-arrow-box);
    background: var(--overlay-surface-bg);
    border: var(--vu-border-width) solid var(--tooltip-border-color);
    pointer-events: none;
    z-index: -1;
  }

  :host(:not([arrow])) [part="content"]::before {
    display: none;
  }

  [part="surface"][data-side="top"] [part="content"]::before {
    /* Outer half only: the inner half would double the translucent fill inside the bubble. */
    clip-path: polygon(100% -3px, 100% 100%, -3px 100%);
    bottom: calc((var(--tooltip-arrow-box) / -2) + var(--tooltip-arrow-inset));
    left: calc(var(--tooltip-arrow-offset) - (var(--tooltip-arrow-box) / 2));
    transform: rotate(45deg);
    border-top: none;
    border-left: none;
  }

  [part="surface"][data-side="bottom"] [part="content"]::before {
    /* Outer half only: the inner half would double the translucent fill inside the bubble. */
    clip-path: polygon(0 0, calc(100% + 3px) 0, 0 calc(100% + 3px));
    top: calc((var(--tooltip-arrow-box) / -2) + var(--tooltip-arrow-inset));
    left: calc(var(--tooltip-arrow-offset) - (var(--tooltip-arrow-box) / 2));
    transform: rotate(45deg);
    border-bottom: none;
    border-right: none;
  }

  [part="surface"][data-side="left"] [part="content"]::before {
    /* Outer half only: the inner half would double the translucent fill inside the bubble. */
    clip-path: polygon(-3px 0, 100% 0, 100% calc(100% + 3px));
    right: calc((var(--tooltip-arrow-box) / -2) + var(--tooltip-arrow-inset));
    top: calc(var(--tooltip-arrow-offset) - (var(--tooltip-arrow-box) / 2));
    transform: rotate(45deg);
    border-bottom: none;
    border-left: none;
  }

  [part="surface"][data-side="right"] [part="content"]::before {
    /* Outer half only: the inner half would double the translucent fill inside the bubble. */
    clip-path: polygon(0 -3px, 0 100%, calc(100% + 3px) 100%);
    left: calc((var(--tooltip-arrow-box) / -2) + var(--tooltip-arrow-inset));
    top: calc(var(--tooltip-arrow-offset) - (var(--tooltip-arrow-box) / 2));
    transform: rotate(45deg);
    border-top: none;
    border-right: none;
  }

  @media (prefers-contrast: more) {
    [part="content"] {
      border-width: var(--vu-border-width-emphasis);
    }
  }

  @media (prefers-reduced-transparency: reduce) {
    [part="content"],
    [part="content"]::before {
      background: var(--tooltip-panel-bg);
      backdrop-filter: none;
      -webkit-backdrop-filter: none;
      filter: none;
    }
  }

  @media (forced-colors: active) {
    [part="content"] {
      forced-color-adjust: none;
      border-color: CanvasText;
      background: Canvas;
      color: CanvasText;
      filter: none;
      box-shadow: none;
    }

    [part="content"]::before {
      display: none;
    }
  }
`;
