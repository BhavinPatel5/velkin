import { css, type CSSResult } from "lit";
import {
  menuOverlayCohesionHost,
  menuOverlayCohesionSize,
} from "../internals/styles/menu-overlay-cohesion.css.js";
import { surfaceToneInteractionHost } from "../internals/styles/surface-tone-interaction.css.js";
import { overlaySurfaceGuard } from "../internals/styles/overlay-surface-guard.css.js";
import {
  menuPanelInnerClip,
  menuPanelItemCorners,
  menuPanelRadiusTokens,
} from "../internals/styles/menu-panel-radius.css.js";
import { menuStackDividerHost } from "../internals/styles/menu-stack-dividers.css.js";
import {
  glassSurfaceHost,
  glassReducedTransparency,
} from "../internals/styles/glass-surface.css.js";
import { controlSizeMetricsTokens } from "../internals/styles/control-size-metrics.css.js";
import {
  chromeClip,
  chromeItem,
  chromeItemTokens,
} from "../internals/styles/chrome-item.css.js";
import {
  selectionIndicator,
  selectionIndicatorTokens,
} from "../internals/styles/selection-indicator.css.js";
import { directionHost, mirrorInRtl } from "../internals/styles/direction.css.js";
import { forcedColorsSelected } from "../internals/styles/forced-colors.css.js";

export const navbarStyles: CSSResult = css`
  ${overlaySurfaceGuard}
  ${surfaceToneInteractionHost}
  ${glassSurfaceHost}
  ${glassReducedTransparency}
  ${controlSizeMetricsTokens}
  ${chromeItemTokens}
  ${selectionIndicatorTokens}
  ${directionHost}
  /* Submenu rows open toward the inline end: the chevron points that way in RTL too. */
  ${mirrorInRtl(".submenu-chevron")}

  :host {
    display: block;
    width: 100%;
    box-sizing: border-box;
    font-family: var(--vu-font-sans);

    /* Chrome height contract: one bar height per size; condensed = one step down. */
    --navbar-bar-block-size: var(--vu-csm-chrome-min-block-size);
    --navbar-bar-block-size-condensed: var(--vu-csm-chrome-condensed-block-size);
    --navbar-bar-px: var(--vu-space-3);
    --navbar-link-px: var(--vu-space-3);
    --navbar-link-font: var(--vu-csm-chrome-font-size);
    --navbar-items-gap: var(--vu-space-1);
    --navbar-bar-gap: var(--vu-space-2);
    --navbar-max-width: calc(var(--vu-spacing) * 288);

    --navbar-bg: var(--vu-color-surface);
    --navbar-fg: var(--vu-color-surface-foreground);
    --navbar-border-block-end: var(--vu-border-primary);
    /* Family elevation table: flat = border only, elevated = surface shadow, stuck = sticky cast. */
    --navbar-shadow: var(--vu-shadow-0);

    --navbar-menu-left: 0px;
    --navbar-menu-top: 0px;
    --navbar-submenu-left: 0px;
    --navbar-submenu-top: 0px;
    ${menuOverlayCohesionHost}
    --navbar-menu-radius: var(--menu-overlay-radius);
    --navbar-menu-pad: var(--menu-overlay-pad);
    --navbar-menu-row-pad-block: var(--menu-overlay-row-pad-block);
    --navbar-menu-row-pad-inline: var(--menu-overlay-row-pad-inline);
    --navbar-menu-row-font: var(--menu-overlay-row-font-size);
    --navbar-menu-row-min-block-size: var(--menu-overlay-row-min-block-size);
    --navbar-menu-min-w: var(--menu-overlay-min-inline-size);
    --navbar-menu-max-h: calc(var(--vu-spacing) * 88);
    --menu-panel-radius: var(--navbar-menu-radius);
    --menu-panel-pad: var(--navbar-menu-pad);
    ${menuPanelRadiusTokens}

    color: var(--navbar-fg);
    background: color-mix(in oklab, var(--navbar-bg) var(--vu-surface-fill, 100%), transparent);
    border-block-end: var(--navbar-border-block-end);
    box-shadow: var(--navbar-shadow);
    backdrop-filter: var(--vu-surface-backdrop-filter);
    -webkit-backdrop-filter: var(--vu-surface-backdrop-filter);
    transition:
      background-color var(--vu-duration-normal) var(--vu-ease-out-cubic),
      color var(--vu-duration-normal) var(--vu-ease-out-cubic),
      box-shadow var(--vu-duration-normal) var(--vu-ease-out-cubic),
      border-color var(--vu-duration-normal) var(--vu-ease-out-cubic);
  }

  /* Bar links follow the bar's link padding knob at every size. */
  :host,
  :host([size]) {
    --chrome-item-px: var(--navbar-link-px);
  }

  ${menuOverlayCohesionSize}

  :host([variant="transparent"]) {
    --navbar-bg: transparent;
    --navbar-border-block-end: var(--vu-border-width) solid transparent;
  }

  /* Pinned over scrolled content: gain the solid surface so links stay legible. */
  :host([variant="transparent"][stuck]) {
    --navbar-bg: var(--vu-color-surface);
    --navbar-fg: var(--vu-color-surface-foreground);
    --navbar-border-block-end: var(--vu-border-primary);
  }

  :host([size="sm"]) {
    --navbar-bar-px: var(--vu-space-2);
    --navbar-link-px: var(--vu-space-2-5);
    --navbar-items-gap: var(--vu-space-half);
    --navbar-bar-gap: var(--vu-space-1-5);
  }

  :host([size="lg"]) {
    --navbar-bar-px: var(--vu-space-4);
    --navbar-link-px: var(--vu-space-4);
    --navbar-items-gap: var(--vu-space-1-5);
    --navbar-bar-gap: var(--vu-space-3);
  }

  :host([contained]) .bar,
  :host([contained]) .m-top {
    max-width: var(--navbar-max-width);
    margin-inline: auto;
    width: 100%;
    box-sizing: border-box;
  }

  :host([sticky]) {
    position: sticky;
    top: 0;
    z-index: var(--vu-z-sticky);
  }

  /* Stuck (StickyController mirrors [stuck]): the sticky cast replaces the resting border. */
  :host([sticky][stuck]) {
    --navbar-shadow: var(--vu-shadow-sticky);
    border-block-end-color: transparent;
  }

  /* Condense = one chrome step down. Height snaps (layout properties are never transitioned). */
  :host([sticky][condense][stuck]) {
    --navbar-bar-block-size: var(--navbar-bar-block-size-condensed);
  }

  :host([isMobile]) .desktop {
    display: none;
  }

  :host([isMobile]) .mobile {
    display: flex;
  }

  @media (display-mode: window-controls-overlay) {
    :host([pwaOverlay]) {
      position: fixed;
      top: env(titlebar-area-y, var(--vu-space-0));
      left: env(titlebar-area-x, var(--vu-space-0));
      width: env(titlebar-area-width, 100vw);
      height: env(titlebar-area-height, var(--vu-space-8));
      z-index: var(--vu-z-chrome);
      pointer-events: auto;
      border-bottom: none;
      box-shadow: none;
    }

    :host([pwaOverlay]) .bar {
      height: env(titlebar-area-height, var(--vu-space-12));
      box-shadow: none;
      border-bottom: none;
      -webkit-app-region: drag;
    }
  }

  .btn,
  .menu-row,
  .m-btn,
  select,
  input,
  a,
  vu-icon,
  slot,
  .slot-pre,
  .slot-post {
    -webkit-app-region: no-drag;
  }

  .bar {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--navbar-bar-gap);
    /* The host's 1px block-end edge counts toward the chrome height (as in vu-menubar). */
    block-size: calc(var(--navbar-bar-block-size) - var(--vu-border-width));
    padding-block: 0;
    padding-inline: var(--navbar-bar-px);
    box-sizing: border-box;
    white-space: nowrap;
    overflow: visible;
  }

  /* The item track spans the bar height so the pill and the focus ring have room above and
     below. Inline overflow clips with ring room (chromeClip). */
  .bar-items {
    position: relative;
    display: flex;
    align-items: center;
    align-self: stretch;
    flex: 1 1 auto;
    min-width: 0;
    gap: var(--navbar-items-gap);
  }

  ${chromeClip(".bar-items")}

  .slot-pre,
  .slot-post {
    display: flex;
    align-items: center;
    flex: 0 0 auto;
    gap: var(--navbar-bar-gap);
  }

  .slot-pre[hidden],
  .slot-post[hidden] {
    display: none;
  }

  :host:not(:has([slot="prepend"])) .desktop .slot-pre,
  :host:not(:has([slot="append"])) .desktop .slot-post,
  :host:not(:has([slot="prepend-mobile"])) .mobile .slot-pre,
  :host:not(:has([slot="append-mobile"])) .mobile .slot-post {
    display: none;
  }
  :host([data-vu-slots]:not([data-vu-slots~="prepend"])) .desktop .slot-pre,
  :host([data-vu-slots]:not([data-vu-slots~="append"])) .desktop .slot-post,
  :host([data-vu-slots]:not([data-vu-slots~="prepend-mobile"])) .mobile .slot-pre,
  :host([data-vu-slots]:not([data-vu-slots~="append-mobile"])) .mobile .slot-post {
    display: none;
  }

  .slot-pre {
    margin-inline-end: var(--vu-space-2);
  }

  .slot-post {
    margin-inline-start: var(--vu-space-2);
  }

  .btn {
    position: relative;
    display: inline-flex;
    border: none;
    background: transparent;
    /* Inactive links sit at 68% (<a> links included). */
    color: color-mix(in oklab, var(--navbar-fg) 68%, transparent);
    font-size: var(--navbar-link-font);
    font-weight: var(--vu-font-weight-medium);
    font-family: var(--vu-font-sans);
    letter-spacing: var(--vu-letter-spacing-normal);
    text-decoration: none;
    cursor: pointer;
    flex-shrink: 0;
  }

  .m-btn {
    display: inline-flex;
    justify-content: center;
    inline-size: var(--chrome-item-block-size);
    border: none;
    background: transparent;
    color: var(--navbar-fg);
    font-size: var(--navbar-link-font);
    cursor: pointer;
  }

  ${chromeItem({
    item: ".btn, .m-btn",
    open: ':is(.btn, .m-btn):is(.open, [aria-expanded="true"])',
  })}

  .m-btn {
    padding-inline: 0;
  }

  :host(:not([indicator="none"])) {
    --chrome-item-radius: var(--vu-radius-full);
  }

  @media (hover: hover) {
    .btn:hover:not([aria-disabled="true"]) {
      color: var(--navbar-fg);
    }
  }

  .btn.active,
  .btn.open {
    color: var(--navbar-fg);
  }

  /* The current page and an open menu must not look alike: the current page keeps the 12% pill and
     goes semibold; an open (or hovered) menu trigger only takes the light hover tint. */
  .btn.active {
    font-weight: var(--vu-font-weight-semibold);
  }
  :is(.btn, .m-btn):is(.open, [aria-expanded="true"]) {
    --chrome-item-active-bg: var(--vu-color-hover-tint);
  }

  /* One sliding tinted pill per track (selectionIndicator) marks the current page. */
  .indicator {
    --selection-indicator-radius: var(--vu-radius-full);
  }

  :host([indicator="none"]) .indicator {
    display: none;
  }

  ${selectionIndicator(':host(:not([indicator="none"])) .indicator', "pill")}

  :host(:not([indicator="none"])) .indicator {
    --selection-indicator-color: color-mix(in oklab, currentColor 12%, transparent);
    inset-block: calc((100% - var(--chrome-item-block-size)) / 2);
  }

  ${forcedColorsSelected(':host(:not([indicator="none"])) .btn.active')}

  vu-icon {
    display: inline-block;
    width: 1em;
    height: 1em;
  }

  .menu-panel {
    position: fixed;
    left: var(--navbar-menu-left, 0px);
    top: var(--navbar-menu-top, 0px);
    /* Physical on purpose: left / top are viewport px from the popover controller. The UA popover
       sheet sets inset: 0, and in RTL an over-constrained right wins over left, pinning the panel
       to the viewport edge. */
    right: auto;
    bottom: auto;
    min-inline-size: var(--navbar-menu-min-w);
    max-inline-size: calc(100vw - var(--vu-space-4));
    margin: 0;
    padding: var(--navbar-menu-pad);
    border: var(--menu-overlay-border);
    border-radius: var(--navbar-menu-radius);
    background: var(--menu-overlay-bg);
    color: var(--menu-overlay-fg);
    box-shadow: var(--menu-overlay-shadow);
    backdrop-filter: var(--menu-overlay-backdrop-filter, var(--vu-overlay-backdrop-filter));
    -webkit-backdrop-filter: var(--menu-overlay-backdrop-filter, var(--vu-overlay-backdrop-filter));
    box-sizing: border-box;
    /* Clip chrome to the panel curve; scroll stays on .menu-scroll / .mega-grid. */
    overflow: hidden;
  }

  .menu-panel[data-kind="nested"] {
    left: var(--navbar-submenu-left, 0px);
    top: var(--navbar-submenu-top, 0px);
    min-inline-size: var(--navbar-menu-min-w);
  }

  .menu-panel.menu-mega {
    min-inline-size: min(48rem, calc(100vw - var(--vu-space-4)));
    max-inline-size: calc(100vw - var(--vu-space-4));
  }

  .mega-grid {
    display: grid;
    grid-template-columns: repeat(3, minmax(10rem, 1fr));
    gap: var(--vu-space-3);
    max-block-size: var(--navbar-menu-max-h);
    overflow-y: auto;
    ${menuPanelInnerClip}
  }

  .menu-panel.menu-mega[data-cols="1"] .mega-grid {
    grid-template-columns: repeat(1, minmax(10rem, 1fr));
  }

  .menu-panel.menu-mega[data-cols="2"] .mega-grid {
    grid-template-columns: repeat(2, minmax(10rem, 1fr));
  }

  .menu-panel.menu-mega[data-cols="4"] .mega-grid {
    grid-template-columns: repeat(4, minmax(10rem, 1fr));
  }

  .menu-panel.menu-mega[data-cols="5"] .mega-grid {
    grid-template-columns: repeat(5, minmax(10rem, 1fr));
  }

  .menu-panel.menu-mega[data-cols="6"] .mega-grid {
    grid-template-columns: repeat(6, minmax(10rem, 1fr));
  }

  .mega-col {
    display: flex;
    flex-direction: column;
    gap: var(--vu-space-1);
    min-width: 0;
  }

  .mega-heading {
    font-size: var(--vu-font-size-xs);
    font-weight: var(--vu-font-weight-semibold);
    letter-spacing: var(--vu-letter-spacing-wide);
    text-transform: uppercase;
    color: color-mix(in oklab, var(--vu-color-overlay-foreground) 62%, transparent);
    padding: var(--vu-space-1) var(--vu-space-2) 0;
  }

  .mega-sub {
    font-size: var(--vu-font-size-xs);
    color: color-mix(in oklab, var(--vu-color-overlay-foreground) 64%, transparent);
    padding: 0 var(--vu-space-2);
  }

  .mega-rows {
    display: flex;
    flex-direction: column;
    --menu-stack-gap: var(--vu-space-half);
    gap: var(--menu-stack-gap);
  }

  .menu-scroll {
    display: flex;
    flex-direction: column;
    --menu-stack-gap: var(--vu-space-half);
    gap: var(--menu-stack-gap);
    max-block-size: var(--navbar-menu-max-h);
    overflow-y: auto;
    ${menuPanelInnerClip}
  }

  .menu-row {
    display: flex;
    align-items: center;
    gap: var(--vu-space-2);
    width: 100%;
    min-block-size: var(--navbar-menu-row-min-block-size);
    padding: var(--navbar-menu-row-pad-block) var(--navbar-menu-row-pad-inline);
    border: none;
    background: transparent;
    text-align: start;
    color: inherit;
    font-size: var(--navbar-menu-row-font);
    font-weight: var(--vu-font-weight-normal);
    font-family: var(--vu-font-sans);
    cursor: pointer;
    box-sizing: border-box;
    transition: background var(--vu-duration-fast) var(--vu-ease-out-cubic);
    ${menuPanelItemCorners}
  }

  @media (hover: hover) {
    .menu-row:hover:not([aria-disabled="true"]):not(.active) {
      background: var(--menu-overlay-hover);
    }
  }

  .menu-row.active {
    color: var(--vu-color-accent-text);
    font-weight: var(--vu-font-weight-medium);
  }

  @media (hover: hover) {
    .menu-row.active:hover:not([aria-disabled="true"]) {
      background: var(--menu-overlay-hover);
      /* Plain accent text is too faint on the hover fill in the dark theme. */
      color: color-mix(
        in oklab,
        var(--vu-color-accent-text) 80%,
        var(--vu-color-overlay-foreground)
      );
    }
  }

  .menu-row[aria-disabled="true"] {
    opacity: var(--vu-opacity-disabled-control);
    cursor: not-allowed;
  }

  .menu-row:active:not([aria-disabled="true"]) {
    background-image: linear-gradient(var(--vu-color-active-tint), var(--vu-color-active-tint));
  }

  /* Rows sit in a clipping scroller: inset ring. */
  .menu-row:focus-visible {
    outline: none;
    box-shadow: var(--vu-focus-ring-inset);
  }

  .menu-row.no-icon {
    padding-inline-start: var(--navbar-menu-row-pad-inline);
  }

  .cell-state,
  .cell-R {
    display: flex;
    align-items: center;
    justify-content: center;
    flex: 0 0 auto;
  }

  .cell-label {
    display: flex;
    flex-direction: column;
    flex: 1 1 auto;
    min-width: 0;
    gap: var(--vu-space-half);
  }

  .cell-label > span:first-child {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .sub {
    font-size: var(--vu-font-size-xs);
    color: color-mix(in oklab, var(--vu-color-overlay-foreground) 68%, transparent);
    font-weight: var(--vu-font-weight-normal);
  }

  .cell-R {
    margin-inline-start: var(--vu-space-1);
    color: color-mix(in oklab, var(--vu-color-overlay-foreground) 64%, transparent);
    gap: var(--vu-space-1-5);
  }

  .shortcut {
    font-size: var(--vu-font-size-xs);
    color: color-mix(in oklab, var(--vu-color-overlay-foreground) 64%, transparent);
    font-variant-numeric: tabular-nums;
  }

  .badge {
    font-size: var(--vu-font-size-xs);
    font-weight: var(--vu-font-weight-medium);
    padding: var(--vu-space-half) var(--vu-space-1-5);
    border-radius: var(--vu-radius-full);
    background: color-mix(in oklab, var(--vu-color-accent) 16%, transparent);
    /* Reads on the tint also while the row is hovered. */
    color: color-mix(in oklab, var(--vu-color-accent-text) 70%, var(--vu-color-overlay-foreground));
  }

  a.menu-row {
    text-decoration: none;
    color: inherit;
  }

  .menu-scroll > .divider,
  .mega-rows > .divider {
    --divider-color: color-mix(in oklab, var(--vu-color-overlay-foreground) 14%, transparent);
    --menu-stack-divider-inset-inline: var(--vu-space-2);
    ${menuStackDividerHost}
  }

  .mobile {
    display: none;
    flex-direction: column;
  }

  .m-top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    block-size: calc(var(--navbar-bar-block-size) - var(--vu-border-width));
    padding-block: 0;
    padding-inline: var(--navbar-bar-px);
    gap: var(--vu-space-2);
    box-sizing: border-box;
  }

  vu-nav-panel {
    flex: 1 1 auto;
    min-height: 0;
  }

  .m-drawer-body {
    display: flex;
    flex-direction: column;
    gap: var(--vu-space-2);
    min-height: 0;
  }

  .m-drawer-body > slot[hidden] {
    display: none;
  }

  :host:not(:has([slot="header"])) .m-drawer-body > slot[name="header"],
  :host:not(:has([slot="footer"])) .m-drawer-body > slot[name="footer"] {
    display: none;
  }
  :host([data-vu-slots]:not([data-vu-slots~="header"])) .m-drawer-body > slot[name="header"],
  :host([data-vu-slots]:not([data-vu-slots~="footer"])) .m-drawer-body > slot[name="footer"] {
    display: none;
  }

  @media (prefers-reduced-motion: reduce) {
    :host,
    .menu-row {
      transition-duration: var(--vu-duration-instant);
    }
  }

  @media (prefers-contrast: more) {
    .btn:focus-visible,
    .menu-row:focus-visible,
    .m-btn:focus-visible {
      outline: var(--vu-border-width-emphasis) solid var(--vu-color-focus);
      outline-offset: var(--vu-space-half);
    }
  }

  @media (prefers-reduced-transparency: reduce) {
    :host {
      background: var(--navbar-bg);
      backdrop-filter: none;
      -webkit-backdrop-filter: none;
    }
    [part="top-menu"],
    [part="nested-menu"],
    .menu-panel {
      background: var(--vu-color-overlay);
      color: var(--vu-color-overlay-foreground);
      backdrop-filter: none;
      -webkit-backdrop-filter: none;
    }
  }

  @media (forced-colors: active) {
    .menu-row:focus-visible {
      outline: var(--vu-border-width-emphasis) solid Highlight;
      outline-offset: calc(-1 * var(--vu-border-width-emphasis));
      box-shadow: none;
    }

    :host([sticky][stuck]) {
      border-block-end: var(--vu-border-width) solid CanvasText;
    }

    [part="top-menu"],
    [part="nested-menu"] {
      forced-color-adjust: none;
      border: var(--vu-border-width-emphasis) solid CanvasText;
      background: Canvas;
      color: CanvasText;
    }
  }
`;
