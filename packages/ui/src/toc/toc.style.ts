import { css } from "lit";
import { overlaySurfaceGuard } from "../internals/styles/overlay-surface-guard.css.js";
import {
  glassOverlayHost,
  glassReducedTransparency,
} from "../internals/styles/glass-surface.css.js";
import { overlaySurface, overlaySurfaceTokens } from "../internals/styles/overlay-surface.css.js";

export const tocStyles = css`
  ${overlaySurfaceGuard}
  ${glassOverlayHost}
  ${glassReducedTransparency}
  ${overlaySurfaceTokens}

  :host {
    display: block;
    min-inline-size: 0;
    font-family: var(--vu-font-sans);
    font-size: var(--vu-font-size-sm);
    line-height: var(--vu-line-height-sm);
    --toc-indent: var(--vu-space-3);
    --toc-inset: var(--vu-space-4);
    --toc-panel-width: 16rem;
    --toc-panel-left: 0px;
    --toc-panel-top: 0px;
    --overlay-surface-pad: var(--vu-space-1-5);
    --overlay-surface-radius: var(--vu-radius-xl);
  }

  :host([hidden]) {
    display: none !important;
  }

  /* Outer styles win over these, so a page can place the bars itself. */
  :host([variant="floating"]) {
    position: fixed;
    inset-block-start: 50%;
    inset-inline-end: var(--toc-inset);
    translate: 0 -50%;
    z-index: var(--vu-z-chrome);
  }

  nav[hidden] {
    display: none;
  }

  [part="label"] {
    margin: 0;
    padding-block-end: var(--vu-space-2);
    font: var(--vu-text-label-sm);
    color: var(--vu-color-muted);
  }

  ul {
    margin: 0;
    padding: 0;
    list-style: none;
  }

  [part="list"] {
    position: relative;
    border-inline-start: var(--vu-border-width) solid var(--vu-color-separator);
  }

  [part~="link"] {
    display: block;
    box-sizing: border-box;
    inline-size: 100%;
    margin: 0;
    margin-inline-start: calc(var(--vu-border-width) * -1);
    padding: var(--vu-space-1) var(--vu-space-2);
    padding-inline-start: calc(var(--vu-space-3) + var(--_depth, 0) * var(--toc-indent));
    border: 0;
    border-inline-start: var(--vu-border-width-emphasis) solid transparent;
    border-radius: 0;
    background: none;
    font: inherit;
    text-align: start;
    text-decoration: none;
    overflow-wrap: anywhere;
    color: var(--vu-color-muted);
    cursor: pointer;
    transition:
      color var(--vu-duration-normal) var(--vu-ease-out-cubic),
      border-color var(--vu-duration-normal) var(--vu-ease-out-cubic);
  }

  @media (hover: hover) {
    [part~="link"]:hover {
      color: var(--vu-color-foreground);
    }
  }
  [part~="link"]:active {
    color: var(--vu-color-foreground);
  }

  [part~="link"][aria-current] {
    border-inline-start-color: var(--vu-color-accent-text);
    color: var(--vu-color-accent-text);
    font-weight: var(--vu-font-weight-medium);
    transition-property: color;
  }

  /* The line on its way to the new section; the entries leave theirs out meanwhile. */
  .mark {
    box-sizing: border-box;
    border-inline-start: var(--vu-border-width-emphasis) solid var(--vu-color-accent-text);
  }
  [data-gliding] [part~="link"] {
    transition-property: color;
  }
  [data-gliding] [part~="link"][aria-current] {
    border-inline-start-color: transparent;
  }

  [part~="link"]:focus-visible {
    outline: none;
    border-radius: var(--vu-radius-sm);
    box-shadow: var(--vu-focus-ring-inset);
  }

  [part="bars"] {
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    box-sizing: border-box;
    inline-size: var(--vu-space-9);
    min-block-size: var(--vu-target-min);
    max-block-size: 60vh;
    padding: var(--vu-space-1-5);
    border: 0;
    border-radius: var(--vu-radius-sm);
    background: none;
    color: inherit;
    cursor: pointer;
  }
  [part="bars"]:focus-visible {
    outline: none;
    box-shadow: var(--vu-focus-ring);
  }

  /* Rows share the height, so a long page packs its bars closer instead of growing. */
  .bar {
    flex: 0 1 var(--vu-space-3-5);
    min-block-size: 0;
    display: flex;
    align-items: center;
    justify-content: flex-end;
    inline-size: 100%;
  }
  .bar::before {
    content: "";
    inline-size: max(25%, calc(66.667% - var(--_depth, 0) * 16.667%));
    block-size: 2px;
    border-radius: var(--vu-radius-full);
    background: var(--vu-color-border);
    transition: background-color var(--vu-duration-normal) var(--vu-ease-out-cubic);
  }
  .bar.current::before {
    inline-size: 100%;
    background: var(--vu-color-accent);
  }

  [part="surface"] {
    position: fixed;
    left: var(--toc-panel-left);
    top: var(--toc-panel-top);
    /* The UA popover style sets every inset to 0, which pins an RTL panel to the right edge. */
    right: auto;
    bottom: auto;
    z-index: var(--vu-z-popover);
    inline-size: max-content;
    max-inline-size: var(--toc-panel-width);
    margin: 0;
    padding: 0;
    border: 0;
    background: transparent;
    overflow: visible;
  }
  /* Fills the gap to the bars, so the pointer never leaves on its way to the list. */
  [part="surface"]::before {
    content: "";
    position: absolute;
    inset-block: 0;
    inline-size: var(--vu-space-2);
  }
  [part="surface"][data-side="left"]::before {
    left: 100%;
  }
  [part="surface"][data-side="right"]::before {
    right: 100%;
  }

  ${overlaySurface('[part="panel"]')}

  [part="panel"] {
    max-block-size: min(70vh, 32rem);
    overflow: auto;
    overscroll-behavior: contain;
  }

  /* The open list is a small menu: plain rows with the neutral hover fill, no side line. */
  [part="panel"] [part="list"],
  [part="panel"] .mark {
    border-color: transparent;
  }
  [part="panel"] [part="list"] {
    border-inline-start-width: 0;
  }
  [part="panel"] [part~="link"] {
    margin-inline-start: 0;
    padding: var(--vu-space-1-5) var(--vu-space-3);
    padding-inline-start: calc(var(--vu-space-3) + var(--_depth, 0) * var(--toc-indent));
    border-inline-start-width: 0;
    border-radius: var(--vu-radius-md);
    transition:
      color var(--vu-duration-normal) var(--vu-ease-out-cubic),
      background-color var(--vu-duration-normal) var(--vu-ease-out-cubic);
  }
  [part="panel"] [part~="link"][aria-current] {
    font-weight: var(--vu-font-weight-normal);
  }
  @media (hover: hover) {
    [part="panel"] [part~="link"]:hover {
      background: var(--vu-color-default);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    [part~="link"],
    .bar::before {
      transition-duration: var(--vu-duration-instant);
    }
  }

  @media (forced-colors: active) {
    [part~="link"] {
      color: LinkText;
    }
    [part~="link"][aria-current] {
      color: CanvasText;
    }
    [part="list"]:not([data-gliding]) [part~="link"][aria-current],
    .mark {
      border-inline-start-color: Highlight;
    }
    [part~="link"]:focus-visible,
    [part="bars"]:focus-visible {
      outline: var(--vu-border-width-emphasis) solid Highlight;
      outline-offset: calc(var(--vu-border-width-emphasis) * -1);
      box-shadow: none;
    }
    .bar::before {
      background: CanvasText;
    }
    .bar.current::before {
      background: Highlight;
    }
  }
`;
