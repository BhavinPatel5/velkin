import { css } from "lit";
import { overlaySurfaceGuard } from "../internals/styles/overlay-surface-guard.css.js";
import { directionHost } from "../internals/styles/direction.css.js";
import { chromeItem, chromeItemTokens } from "../internals/styles/chrome-item.css.js";
import { rowStateTokens, rowStates } from "../internals/styles/row-states.css.js";
import {
  menuOverlayCohesionHost,
  menuOverlayCohesionSize,
} from "../internals/styles/menu-overlay-cohesion.css.js";
import {
  menuPanelItemCorners,
  menuPanelRadiusTokens,
} from "../internals/styles/menu-panel-radius.css.js";

export const breadcrumbStyles = css`
  ${overlaySurfaceGuard}
  ${directionHost}
  ${chromeItemTokens}
  ${rowStateTokens}

  :host {
    display: block;
    min-inline-size: 0;
    color: var(--vu-color-foreground);
    ${menuOverlayCohesionHost}
    --bc-overflow-pad: var(--menu-overlay-pad);
    --bc-overflow-radius: var(--menu-overlay-radius);
    --menu-panel-radius: var(--bc-overflow-radius);
    --menu-panel-pad: var(--bc-overflow-pad);
    /* Ellipsis hit target — tracks size so it aligns with crumb link height (>= 24px target). */
    --bc-ellipsis-size: calc(var(--vu-spacing) * 6);
    /* Overflow rows use the menu row hover (menu cohesion). */
    --row-hover-bg: var(--menu-overlay-hover);
    ${menuPanelRadiusTokens}
  }

  ${menuOverlayCohesionSize}

  /* Ellipsis trigger = a square chrome item sized like a crumb link (>= 24px target). */
  :host,
  :host([size]) {
    --chrome-item-block-size: var(--bc-ellipsis-size);
    --chrome-item-px: var(--vu-space-0);
    --chrome-item-radius: var(--vu-control-radius-sm);
  }

  /* Items and the ellipsis are made non-interactive by the group relay (rule 20: never
     pointer-events on the host). */
  :host([disabled]) {
    opacity: var(--vu-opacity-disabled-control);
    cursor: var(--vu-cursor-disabled);
  }
  /* Avoid stacking with link/ellipsis opacity under the host dim. */
  :host([disabled]) [part="ellipsis-button"] {
    opacity: 1;
  }

  [part="base"] {
    display: block;
    min-inline-size: 0;
  }

  /* The flex container — flex-wrap lets long trails wrap onto subsequent lines
     instead of overflowing horizontally. */
  [part="list"] {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--breadcrumb-item-gap, calc(var(--vu-spacing) * 1.5));
    list-style: none;
    margin: 0;
    padding: 0;
    min-inline-size: 0;
  }

  :host([size="sm"]) {
    --breadcrumb-item-gap: 0px;
    --bc-ellipsis-size: var(--vu-target-min);
    --breadcrumb-size-icon: 1em;
    font-size: var(--vu-font-size-xs);
  }

  :host([size="md"]) {
    --breadcrumb-item-gap: 1px;
    font-size: var(--vu-font-size-sm);
  }

  :host([size="lg"]) {
    --breadcrumb-item-gap: var(--vu-space-half);
    --bc-ellipsis-size: calc(var(--vu-spacing) * 7);
    font-size: var(--vu-font-size-md);
  }

  ::slotted(vu-breadcrumb-item) {
    min-inline-size: 0;
  }

  /* Hidden collapsed items — UA stylesheet handles 'display: none' via [hidden],
     but we add a defensive override since '::slotted([hidden])' is a frequent
     specificity trap (see "?hidden and the specificity trap" rule). */
  ::slotted(vu-breadcrumb-item[hidden]) {
    display: none !important;
  }

  /* The ellipsis trigger — only rendered when items are actively collapsed.
     Sized to match a breadcrumb item visually so it sits on the same baseline. */
  [part="ellipsis"] {
    display: inline-flex;
    align-items: center;
    gap: var(--breadcrumb-item-gap, calc(var(--vu-spacing) * 1.5));
    background: transparent;
    border: none;
    padding: 0;
    margin: 0;
    color: inherit;
    font: inherit;
    cursor: pointer;
    list-style: none;
  }
  /* Defeats the [hidden] vs. [part] specificity tie if 'hidden' is ever reintroduced on this node. */
  [part="ellipsis"][hidden] {
    display: none !important;
  }

  [part="ellipsis-separator"] {
    display: inline-flex;
    align-items: center;
    color: var(--vu-color-foreground);
    opacity: var(--vu-opacity-muted);
    user-select: none;
  }
  /* Chevron separator; chevron-forward mirrors itself in RTL (vu-icon), so it points toward the leaf. */
  [part="ellipsis-separator"] vu-icon {
    font-size: 0.875em;
  }

  [part="ellipsis-button"] {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    inline-size: var(--bc-ellipsis-size);
    block-size: var(--bc-ellipsis-size);
    border: none;
    background: transparent;
    /* Same muted tone as inactive crumb links (opacity token, not a raw 0.65). */
    color: color-mix(in oklab, var(--vu-color-foreground) 72%, transparent);
    cursor: pointer;
    user-select: none;
    -webkit-tap-highlight-color: transparent;
  }

  ${chromeItem({ item: '[part="ellipsis-button"]' })}

  @media (hover: hover) {
    [part="ellipsis-button"]:hover {
      color: var(--vu-color-foreground);
    }
  }
  [part="ellipsis-button"]:is(:active, [aria-expanded="true"], :focus-visible) {
    color: var(--vu-color-foreground);
  }
  [part="ellipsis-button"][hidden] {
    display: none;
  }

  /* Size-preset forwarding — children read forwarded font-size from the host. */
  /* (sm/md/lg font-size + gap + ellipsis size set above with the size selectors.) */

  @media (prefers-reduced-motion: reduce) {
    [part="ellipsis-button"],
    [part="overflow-item"],
    [part="overflow-expand"] {
      transition-duration: var(--vu-duration-instant);
    }
  }

  @media (prefers-contrast: more) {
    [part="ellipsis-separator"],
    ::slotted(vu-breadcrumb-item) {
      opacity: 1;
    }
    @media (hover: hover) {
      [part="ellipsis-button"]:hover {
        background: var(--vu-color-surface-hover);
      }
    }
    [part="ellipsis-button"]:focus-visible {
      box-shadow: none;
      outline: var(--vu-border-width-emphasis) solid currentColor;
      outline-offset: var(--vu-space-half);
    }
  }

  @media (prefers-reduced-transparency: reduce) {
    :host([disabled]) {
      opacity: 1;
      filter: grayscale(1);
    }
    [part="overflow-menu"] {
      background: var(--vu-color-surface);
    }
  }

  /* Overflow dropdown — bordered overlay with elevation shadow. */
  [part="overflow-menu"] {
    position: fixed;
    /* Clear the UA [popover] inset:0 — with right:0 still set, RTL resolves the over-constrained
       box from the right edge and ignores left, stranding the menu at the viewport edge. */
    inset: auto;
    left: var(--breadcrumb-menu-left, var(--vu-spacing));
    top: var(--breadcrumb-menu-top, var(--vu-spacing));
    width: var(--breadcrumb-menu-width, max-content);
    min-inline-size: min(100vw, var(--menu-overlay-min-inline-size));
    max-block-size: calc(var(--vu-spacing) * 35);
    overflow-x: hidden;
    overflow-y: auto;
    margin: 0;
    padding: var(--bc-overflow-pad);
    background: var(--menu-overlay-bg);
    color: var(--menu-overlay-fg);
    border: var(--menu-overlay-border);
    border-radius: var(--bc-overflow-radius);
    box-shadow: var(--menu-overlay-shadow);
    backdrop-filter: var(--menu-overlay-backdrop-filter, var(--vu-overlay-backdrop-filter));
    -webkit-backdrop-filter: var(--menu-overlay-backdrop-filter, var(--vu-overlay-backdrop-filter));
    font-family: var(--vu-font-sans);
    font-size: var(--menu-overlay-row-font-size);
  }

  [part="overflow-item"] {
    display: block;
    inline-size: 100%;
    box-sizing: border-box;
    text-align: start;
    --row-height: var(--menu-overlay-row-min-block-size);
    padding-block: var(--menu-overlay-row-pad-block);
    padding-inline: var(--menu-overlay-row-pad-inline);
    margin: 0;
    border: none;
    ${menuPanelItemCorners}
    font: inherit;
    font-weight: var(--vu-font-weight-medium);
    cursor: pointer;
    user-select: none;
    -webkit-tap-highlight-color: transparent;
  }

  /* Menu rows: hover / press / inset focus (the panel scrolls) / disabled from rowStates. */
  ${rowStates({ row: '[part="overflow-item"], [part="overflow-expand"]', indicator: false })}

  [part="overflow-divider"] {
    --divider-margin: calc(var(--vu-spacing) * 0.75) 0;
    --divider-inset: 3%;
  }

  [part="overflow-expand"] {
    display: block;
    inline-size: 100%;
    box-sizing: border-box;
    text-align: start;
    padding-block: var(--menu-overlay-row-pad-block);
    padding-inline: var(--menu-overlay-row-pad-inline);
    margin: 0;
    margin-block-start: var(--vu-space-1);
    border: none;
    ${menuPanelItemCorners}
    font: inherit;
    font-size: var(--vu-font-size-xs);
    font-weight: var(--vu-font-weight-semibold);
    cursor: pointer;
    user-select: none;
    -webkit-tap-highlight-color: transparent;
    --row-fg: var(--vu-color-accent-text);
  }

  @media (forced-colors: active) {
    [part="ellipsis-separator"] {
      color: CanvasText;
    }
  }
`;
