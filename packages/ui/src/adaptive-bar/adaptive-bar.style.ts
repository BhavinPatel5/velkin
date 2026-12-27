import { css } from "lit";
import {
  menuOverlayCohesionHost,
  menuOverlayCohesionSize,
} from "../internals/styles/menu-overlay-cohesion.css.js";
import { surfaceToneInteractionHost } from "../internals/styles/surface-tone-interaction.css.js";
import { overlaySurfaceGuard } from "../internals/styles/overlay-surface-guard.css.js";
import {
  menuPanelInnerClip,
  menuPanelRadiusTokens,
} from "../internals/styles/menu-panel-radius.css.js";
import {
  glassSurfaceHost,
  glassReducedTransparency,
} from "../internals/styles/glass-surface.css.js";
import { controlSizeMetricsTokens } from "../internals/styles/control-size-metrics.css.js";
import { chromeItem, chromeItemTokens } from "../internals/styles/chrome-item.css.js";

export const adaptiveBarStyles = css`
  ${overlaySurfaceGuard}
  ${surfaceToneInteractionHost}
  ${glassSurfaceHost}
  ${glassReducedTransparency}
  ${controlSizeMetricsTokens}
  ${chromeItemTokens}

  :host {
    display: block;
    width: 100%;
    min-height: 0;
    font-family: var(--vu-font-sans);
    box-sizing: border-box;

    --adaptive-bar-bg: var(--vu-color-surface);
    --adaptive-bar-fg: var(--vu-color-surface-foreground);
    --host-surface-bg: var(--adaptive-bar-bg);
    --adaptive-bar-border: var(--vu-border-width) solid var(--vu-color-border);
    --adaptive-bar-shadow: none;
    /* Chrome height contract: height from the token, content centred (no padding-driven height). */
    --adaptive-bar-py: var(--vu-space-0);
    --adaptive-bar-px: var(--vu-space-3);
    --adaptive-bar-gap: var(--vu-space-2);
    --adaptive-bar-min-block-size: var(--vu-csm-chrome-min-block-size);

    ${menuOverlayCohesionHost}
    --adaptive-menu-bg: var(--menu-overlay-bg);
    --adaptive-menu-fg: var(--menu-overlay-fg);
    --adaptive-menu-shadow: var(--menu-overlay-shadow);
    --adaptive-menu-radius: var(--menu-overlay-radius);
    --adaptive-menu-pad: var(--menu-overlay-pad);
    --menu-panel-radius: var(--adaptive-menu-radius);
    --menu-panel-pad: var(--adaptive-menu-pad);
    ${menuPanelRadiusTokens}
    /* Match dropdown / navbar menu stack — tight rows so hover reads clearly. */
    --adaptive-menu-gap: var(--vu-space-half);
    /* Trigger-to-panel gap and viewport inset read by the popover controller. */
    --adaptive-menu-gap-offset: var(--vu-space-1-5);
    --adaptive-menu-viewport-pad: var(--vu-space-2);

    --overflow-trigger-bg: transparent;
    --overflow-trigger-fg: var(--adaptive-bar-fg);
    --overflow-trigger-bg-hover: var(--vu-color-hover-tint);
    --overflow-trigger-size: var(--chrome-item-block-size);
    /* Family chrome-item radius (matches vu-navbar / vu-menubar items). */
    --overflow-trigger-radius: var(--vu-control-radius-sm);
    --overflow-trigger-icon-size: var(--vu-csm-action-icon-size);

    color: var(--adaptive-bar-fg);
  }

  ${menuOverlayCohesionSize}

  :host([size="sm"]) {
    --adaptive-bar-px: var(--vu-space-2);
    --adaptive-bar-gap: var(--vu-space-1-5);
  }

  :host([size="lg"]) {
    --adaptive-bar-px: var(--vu-space-4);
    --adaptive-bar-gap: var(--vu-space-3);
  }

  [part="bar"] {
    box-sizing: border-box;
    inline-size: 100%;
    background: color-mix(
      in oklab,
      var(--adaptive-bar-bg) var(--vu-surface-fill, 100%),
      transparent
    );
    color: inherit;
    border-block-end: var(--adaptive-bar-border);
    box-shadow: var(--adaptive-bar-shadow);
    backdrop-filter: var(--vu-surface-backdrop-filter);
    -webkit-backdrop-filter: var(--vu-surface-backdrop-filter);
    min-block-size: var(--adaptive-bar-min-block-size);
  }

  .main-container {
    position: relative;
    display: flex;
    align-items: center;
    gap: var(--adaptive-bar-gap);
    flex: 1;
    min-width: 0;
    min-block-size: calc(var(--adaptive-bar-min-block-size) - var(--vu-border-width));
    padding-block: var(--adaptive-bar-py);
    padding-inline: var(--adaptive-bar-px);
    box-sizing: border-box;
  }

  .main-items {
    display: flex;
    align-items: center;
    gap: var(--adaptive-bar-gap);
    flex: 1;
    min-width: 0;
  }

  :host([justify="center"]) .main-items {
    justify-content: center;
  }

  :host([justify="end"]) .main-items {
    justify-content: flex-end;
  }

  /* Items on their way into the menu: over the row, out of its layout, cut off at the bar. */
  .leaving {
    position: absolute;
    inset: 0;
    display: grid;
    align-items: center;
    justify-items: start;
    overflow: clip;
    pointer-events: none;
  }
  .leaving ::slotted(*) {
    grid-area: 1 / 1;
  }

  /* .main-items already takes the free space (flex: 1) and the overflow trigger sits at the end
     (margin-inline-start: auto). A growing spacer would split that space with .main-items and
     send items to the overflow menu once they fill half of the bar. */
  .spacer {
    display: none;
  }

  :host,
  :host([size]) {
    --chrome-item-radius: var(--overflow-trigger-radius);
    --chrome-item-hover-bg: var(--overflow-trigger-bg-hover);
  }

  .overflow-btn {
    display: none;
    justify-content: center;
    flex: 0 0 auto;
    margin-inline-start: auto;
    inline-size: var(--overflow-trigger-size);
    border: 0 solid transparent;
    background-color: var(--overflow-trigger-bg);
    color: var(--overflow-trigger-fg);
    font: inherit;
    line-height: 0;
    cursor: pointer;
    user-select: none;
    -webkit-tap-highlight-color: transparent;
  }

  ${chromeItem({ item: ".overflow-btn" })}

  .overflow-btn {
    padding-inline: 0;
  }

  .overflow-btn vu-icon {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    inline-size: var(--overflow-trigger-icon-size);
    block-size: var(--overflow-trigger-icon-size);
    font-size: var(--overflow-trigger-icon-size);
    line-height: 0;
  }

  .overflow-menu {
    position: fixed;
    top: var(--adaptive-menu-top, 0px);
    left: var(--adaptive-menu-left, 0px);
    /* Physical on purpose: left / top are viewport px from the popover controller. The UA popover
       sheet sets inset: 0, and in RTL an over-constrained right wins over left, pinning the panel
       to the viewport edge. */
    right: auto;
    bottom: auto;
    min-inline-size: var(--menu-overlay-min-inline-size);
    max-inline-size: calc(100vw - var(--vu-space-4));
    margin: 0;
    box-shadow: var(--adaptive-menu-shadow);
    border-radius: var(--adaptive-menu-radius);
    background-color: var(--adaptive-menu-bg);
    color: var(--adaptive-menu-fg);
    border: var(--menu-overlay-border);
    box-sizing: border-box;
    overflow: hidden;
    backdrop-filter: var(--menu-overlay-backdrop-filter, var(--vu-overlay-backdrop-filter));
    -webkit-backdrop-filter: var(--menu-overlay-backdrop-filter, var(--vu-overlay-backdrop-filter));
  }

  .overflow-inner {
    display: flex;
    flex-direction: column;
    flex-wrap: nowrap;
    gap: var(--adaptive-menu-gap);
    padding: var(--adaptive-menu-pad);
    box-sizing: border-box;
    ${menuPanelInnerClip}
  }

  @media (prefers-contrast: more) {
    .overflow-btn:hover {
      background-color: var(--surface-tone-hover);
    }
    .overflow-menu {
      border-color: var(--vu-color-border);
      border-width: var(--vu-border-width-emphasis);
    }
  }

  @media (prefers-reduced-transparency: reduce) {
    [part="bar"] {
      background: var(--adaptive-bar-bg);
      backdrop-filter: none;
      -webkit-backdrop-filter: none;
    }
    .overflow-menu {
      background: var(--vu-color-overlay);
      color: var(--vu-color-overlay-foreground);
      backdrop-filter: none;
      -webkit-backdrop-filter: none;
    }
  }

  @media (forced-colors: active) {
    .overflow-btn:hover {
      outline: var(--vu-border-width) solid CanvasText;
    }
    .overflow-menu {
      border: var(--vu-border-width-emphasis) solid CanvasText;
      box-shadow: none;
    }
  }
`;
