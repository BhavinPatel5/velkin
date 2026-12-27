import { css } from "lit";
import { collapseWhenSlotMissing } from "../internals/styles/slot-collapse.css.js";

export const appLayoutStyles = css`
  :host {
    display: block;
    position: relative;
    box-sizing: border-box;
    inline-size: 100%;
    block-size: 100vh;
    block-size: 100dvh;
    min-block-size: 0;
    overflow: clip;
    font-family: var(--vu-font-sans);
    color: var(--vu-color-foreground);
    background: var(--app-layout-bg);

    --app-layout-bg: var(--vu-color-background);
    --app-layout-sidebar-bg: var(--vu-color-surface-secondary);
    --app-layout-aside-bg: var(--vu-color-background);
    --app-layout-header-bg: var(--vu-color-background);
    --app-layout-divider-color: var(--vu-color-separator);
    --app-layout-sheet-width: 20rem;
  }

  :host([hidden]) {
    display: none !important;
  }

  vu-split-pane {
    block-size: 100%;
    --split-pane-divider-color: var(--app-layout-divider-color);
  }

  /* Nothing to resize or bring back: the panel is missing, a sheet, or closed for good. Clipped, as its
     line and hit area reach over the edge and would make the page scroll sideways. */
  .bare::part(divider) {
    visibility: hidden;
    overflow: clip;
  }

  /* While a panel slides, it and the page reach out of their tracks; the layout itself cuts them off. */
  vu-split-pane:has(> [data-sliding])::part(end) {
    overflow: clip;
  }
  vu-split-pane[data-sliding]::part(end),
  vu-split-pane[data-sliding]::part(divider),
  vu-split-pane:not([slot])[data-sliding]::part(start),
  [data-sliding="open"] > vu-split-pane::part(start) {
    overflow: visible;
  }
  /* The aside stays in front of the page. */
  [data-sliding="close"] > vu-split-pane::part(start) {
    overflow: clip;
  }
  vu-split-pane[data-sliding]::part(divider),
  vu-split-pane[data-sliding] > .panel {
    visibility: visible;
  }

  .panel {
    display: flex;
    flex-direction: column;
    box-sizing: border-box;
    min-block-size: 100%;
  }

  /* Docked panels fill the height and scroll by themselves. */
  [part="sidebar"],
  [part="aside"] {
    block-size: 100%;
    overflow-y: auto;
    overscroll-behavior: contain;
  }

  [part="sidebar"] {
    background: var(--app-layout-sidebar-bg);
  }

  [part="aside"] {
    background: var(--app-layout-aside-bg);
  }

  /* The page column is the scroll container, so a slotted bar can condense or hide on scroll. */
  [part="content"] {
    display: flex;
    flex-direction: column;
    box-sizing: border-box;
    block-size: 100%;
    overflow: auto;
    /* Keeps the sticky header under the split-pane divider. */
    isolation: isolate;
    /* A focused or linked element is never left under the sticky header. */
    scroll-padding-block-start: var(--app-layout-header-size, 0px);
  }

  [part="header"] {
    position: sticky;
    inset-block-start: 0;
    z-index: var(--vu-z-sticky);
    flex: none;
  }

  /* Plain markup needs a fill to cover the page under it; vu-appbar paints (and hides) its own. */
  ::slotted([slot="header"]:not(vu-appbar)) {
    background: var(--app-layout-header-bg);
  }

  [part="main"] {
    flex: 1 0 auto;
    min-inline-size: 0;
    outline: none;
  }

  [part="footer"] {
    flex: none;
  }

  ${collapseWhenSlotMissing("header", '[part="header"]')}
  ${collapseWhenSlotMissing("footer", '[part="footer"]')}

  [part="skip-link"] {
    position: absolute;
    inset-block-start: var(--vu-space-2);
    inset-inline-start: var(--vu-space-2);
    z-index: calc(var(--vu-z-sticky) + 1);
    box-sizing: border-box;
    min-block-size: var(--vu-control-height-md);
    padding-inline: var(--vu-space-4);
    border: 0;
    border-radius: var(--vu-radius-md);
    background: var(--vu-color-overlay);
    color: var(--vu-color-overlay-foreground);
    box-shadow: var(--vu-focus-ring), var(--vu-shadow-overlay);
    font: inherit;
    font-size: var(--vu-font-size-sm);
    font-weight: var(--vu-font-weight-medium);
    cursor: pointer;
  }

  [part="skip-link"]:not(:focus) {
    clip-path: inset(50%);
    pointer-events: none;
  }

  [part="skip-link"]:focus-visible {
    outline: none;
  }

  vu-drawer {
    --drawer-width: min(var(--app-layout-sheet-width), calc(100vw - var(--vu-space-10)));
    --drawer-body-pad: 0;
  }

  @media (forced-colors: active) {
    [part="skip-link"]:focus {
      outline: var(--vu-border-width-emphasis) solid Highlight;
    }
  }
`;
