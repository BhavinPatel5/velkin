import { css } from "lit";
import { overlaySurfaceGuard } from "../internals/styles/overlay-surface-guard.css.js";
import {
  menuOverlayCohesionHost,
  menuOverlayCohesionSize,
} from "../internals/styles/menu-overlay-cohesion.css.js";
import {
  menuPanelItemCorners,
  menuPanelRadiusTokens,
} from "../internals/styles/menu-panel-radius.css.js";
import { controlSizeMetricsTokens } from "../internals/styles/control-size-metrics.css.js";
import { directionHost } from "../internals/styles/direction.css.js";
import { chromeItem, chromeItemTokens } from "../internals/styles/chrome-item.css.js";
import { rowStateTokens, rowStates } from "../internals/styles/row-states.css.js";
import { pressFeedback, pressFeedbackTokens } from "../internals/styles/press-feedback.css.js";
import {
  forcedColorsIndicator,
  forcedColorsSelected,
} from "../internals/styles/forced-colors.css.js";

export const paginationStyles = css`
  ${overlaySurfaceGuard}
  ${controlSizeMetricsTokens}
  ${directionHost}
  ${chromeItemTokens}
  ${rowStateTokens}
  ${pressFeedbackTokens}

  :host {
    display: block;
    max-inline-size: 100%;
    font-family: var(--vu-font-sans);
    --pg-control-size: var(--vu-csm-action-min-block-size);
    --pg-picker-width: var(--vu-csm-chrome-min-block-size);
    --pg-picker-max-height: calc(var(--vu-spacing) * 62.5);
    --pg-radius: var(--vu-control-radius-md);
    --pg-bar-gap: var(--vu-space-2);
    --pg-pages-gap: var(--vu-space-1);
    ${menuOverlayCohesionHost}
    --pg-menu-pad: var(--menu-overlay-pad);
    --pg-menu-radius: var(--menu-overlay-radius);
    --menu-panel-radius: var(--pg-menu-radius);
    --menu-panel-pad: var(--pg-menu-pad);
    ${menuPanelRadiusTokens}
    /* Page-picker rows: menu-cohesion hover. */
    --row-hover-bg: var(--menu-overlay-hover);
  }

  /* Page / prev / next are square Role A items (vu-button height and radius) with the family
     currentColor hover / press tints (chromeItem). */
  :host,
  :host([size]) {
    --chrome-item-block-size: var(--pg-control-size);
    --chrome-item-px: var(--vu-space-0);
    --chrome-item-radius: var(--pg-radius);
  }

  ${menuOverlayCohesionSize}

  :host([size="sm"]) {
    --pg-bar-gap: var(--vu-space-1-5);
    --pg-pages-gap: var(--vu-space-half);
  }

  :host([size="lg"]) {
    --pg-bar-gap: var(--vu-space-3);
    --pg-pages-gap: var(--vu-space-1-5);
  }

  :host([radius="md"]) {
    --pg-radius: var(--vu-control-radius-md);
  }
  :host([radius="full"]) {
    --pg-radius: var(--vu-radius-full);
  }

  [part="base"] {
    position: relative;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: var(--pg-bar-gap);
  }

  [part="overlay"] {
    display: none;
    position: absolute;
    inset: 0;
    border-radius: var(--vu-control-radius-md);
    background: color-mix(
      in oklab,
      var(--vu-color-surface) calc(var(--vu-opacity-subtle) * 100%),
      transparent
    );
    z-index: var(--vu-z-raised);
    align-items: center;
    justify-content: center;
  }

  :host([loading]) [part="overlay"] {
    display: flex;
  }

  :host([loading]) [part="block"] {
    pointer-events: none;
    filter: saturate(0.8) opacity(0.8);
  }

  vu-icon {
    display: inline-flex;
    inline-size: 1em;
    block-size: 1em;
    font-size: var(--vu-csm-action-icon-size);
  }

  /* Grid keeps prev/pages/next on one row; jump spans below without wrapping arrows. The jump
     row is implicit (auto-placed full width) so an absent jump adds no empty row or row gap. */
  [part="bar"] {
    display: grid;
    grid-template-columns: auto minmax(0, max-content) auto;
    grid-template-areas: "prev pages next";
    align-items: center;
    justify-content: center;
    column-gap: var(--pg-bar-gap);
    row-gap: var(--pg-bar-gap);
    inline-size: 100%;
  }

  /* Fewer pages than wanted: the track still asks for the full row, so a content-sized host
     grows back when there is room again. */
  [part="bar"][data-narrow] {
    grid-template-columns:
      auto
      minmax(
        0,
        calc(var(--pg-slots) * (var(--pg-control-size) + var(--pg-pages-gap)) - var(--pg-pages-gap))
      )
      auto;
  }

  [part="bar"][data-narrow] [part="pages"] {
    justify-content: center;
  }

  [part="picker"] {
    position: relative;
    display: grid;
    grid-template-columns: auto auto auto;
    grid-template-areas: "prev trigger next";
    align-items: center;
    justify-content: center;
    column-gap: var(--pg-bar-gap);
    row-gap: var(--pg-bar-gap);
    inline-size: auto;
  }

  /* The arrows hug the pages: when a wider jump row grows the auto arrow columns, the slack
     goes outside the arrows instead of opening a gap between "prev" and the first page. */
  [part="bar"] > [part="prev"],
  [part="picker"] > [part="prev"] {
    grid-area: prev;
    justify-self: end;
  }

  [part="pages"] {
    grid-area: pages;
    position: relative;
    display: flex;
    align-items: center;
    flex-wrap: nowrap;
    overflow: visible;
    gap: var(--pg-pages-gap);
    min-inline-size: 0;
  }

  [part="trigger"] {
    grid-area: trigger;
  }

  [part="bar"] > [part="next"],
  [part="picker"] > [part="next"] {
    grid-area: next;
    justify-self: start;
  }

  [part="menu"] {
    grid-area: trigger;
  }

  [part="ellipsis"] {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    inline-size: var(--pg-control-size);
    block-size: var(--pg-control-size);
    flex-shrink: 0;
    color: var(--vu-color-muted);
    pointer-events: none;
    user-select: none;
  }

  [part="jump"] {
    grid-column: 1 / -1;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    justify-self: center;
    gap: var(--vu-space-1-5);
  }

  [part="jump-label"] {
    font-size: var(--vu-csm-action-font-size);
    color: var(--vu-color-muted);
    white-space: nowrap;
  }

  [part="jump-input"] {
    inline-size: calc(var(--pg-control-size) + var(--vu-space-2));
    block-size: var(--pg-control-size);
    border-radius: var(--pg-radius);
    padding: 0 var(--vu-space-1);
    flex-shrink: 0;
    box-sizing: border-box;
    border: var(--vu-border-width) solid var(--vu-color-field-border);
    background: var(--vu-color-field);
    color: var(--vu-color-field-foreground, var(--vu-color-foreground));
    font-size: var(--vu-csm-field-font-size);
    font-family: inherit;
    text-align: center;
    transition:
      border-color var(--vu-duration-normal) var(--vu-ease-out-cubic),
      box-shadow var(--vu-duration-normal) var(--vu-ease-out-cubic);
  }

  @media (hover: hover) {
    [part="jump-input"]:hover:not(:disabled):not(:focus) {
      border-color: var(--vu-color-field-border-hover);
    }
  }

  /* Field focus model: the ring only (no accent border swap). */
  [part="jump-input"]:focus-visible {
    outline: none;
    border-color: var(--vu-color-field-border-focus);
    box-shadow: var(--vu-focus-ring);
  }

  [part="jump-input"]:disabled {
    opacity: var(--vu-opacity-disabled-control);
    cursor: not-allowed;
  }

  [part="jump-input"]::-webkit-outer-spin-button,
  [part="jump-input"]::-webkit-inner-spin-button {
    -webkit-appearance: none;
    margin: 0;
  }

  /* Go: the default (gray) vu-button — Role A height, inline pad, semibold, radius. */
  [part="jump-go"] {
    box-sizing: border-box;
    block-size: var(--pg-control-size);
    padding-inline: var(--vu-csm-action-px);
    border-radius: var(--pg-radius);
    border: 0;
    background: var(--vu-color-default-strong);
    color: var(--vu-color-default-foreground);
    font-size: var(--vu-csm-action-font-size);
    font-weight: var(--vu-font-weight-semibold);
    font-family: inherit;
    cursor: pointer;
    user-select: none;
    transition:
      background-color var(--vu-duration-normal) var(--vu-ease-out-cubic),
      var(--press-transition);
  }

  @media (hover: hover) {
    [part="jump-go"]:hover:not(:disabled) {
      background: var(--vu-color-default-strong-hover);
    }
  }

  ${pressFeedback('[part="jump-go"]', { mode: "both", transition: false, inert: '[part="jump-go"]:disabled' })}

  [part="jump-go"]:disabled {
    opacity: var(--vu-opacity-disabled-control);
    cursor: var(--vu-cursor-disabled, not-allowed);
  }

  [part="page"],
  [part="prev"],
  [part="next"] {
    inline-size: var(--pg-control-size);
    block-size: var(--pg-control-size);
    flex-shrink: 0;
    background-color: transparent;
    font-size: var(--vu-csm-action-font-size);
    /* Quiet numbers; only the current page is emphasised. */
    font-weight: var(--vu-font-weight-normal);
    font-family: inherit;
    /* Page numbers keep one width per digit, so the row never shifts as pages change. */
    font-variant-numeric: tabular-nums;
    color: var(--vu-color-foreground);
    cursor: pointer;
    user-select: none;
    white-space: nowrap;
    display: flex;
    border: none;
    justify-content: center;
    position: relative;
  }

  ${chromeItem({
    item: '[part="page"], [part="prev"], [part="next"]',
    disabled:
      ':is([part="page"], [part="prev"], [part="next"]):is(:disabled, [aria-disabled="true"])',
  })}

  /* RTL: mirror the arrow glyphs (not the button, so the press nudge stays downward). */
  :is([part="prev"], [part="next"]) vu-icon {
    scale: var(--vu-dir, 1) 1;
  }

  [part="page"][aria-current="page"] {
    background-color: var(--vu-color-accent-soft);
    color: var(--vu-color-accent-soft-foreground);
    font-weight: var(--vu-font-weight-semibold);
    transition-property: color, box-shadow, translate;
  }

  /* The fill on its way to the pressed page; the numbers leave theirs out meanwhile. */
  .mark {
    border-radius: var(--pg-radius);
    background: var(--vu-color-accent-soft);
  }
  [part="pages"][data-gliding] [part="page"] {
    transition-property: color, box-shadow, translate;
  }
  @media not (forced-colors: active) {
    [part="pages"][data-gliding] [part="page"][aria-current="page"]:not(:disabled) {
      background-color: transparent;
    }
  }

  @media (hover: hover) {
    [part="page"][aria-current="page"]:hover:not(:disabled) {
      background-color: var(--vu-color-accent-soft-hover);
    }
  }

  /* Disabled: the opacity token only (no extra muted colour, no double dim). */
  :is([part="page"], [part="prev"], [part="next"]):disabled {
    pointer-events: none;
  }

  ${forcedColorsSelected('[part="page"][aria-current="page"]')}

  /* "4 of 12": the total is muted after the current page (compact pager). */
  .trigger-value {
    font-variant-numeric: tabular-nums;
  }
  .trigger-total {
    color: var(--vu-color-muted);
    font-weight: var(--vu-font-weight-normal);
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
  }

  /* Page-picker trigger reads as a select: field edge + chevron at the control height. */
  [part="trigger"] {
    display: inline-flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--vu-csm-field-gap);
    box-sizing: border-box;
    block-size: var(--pg-control-size);
    min-inline-size: var(--pg-picker-width);
    padding-block: 0;
    padding-inline: var(--vu-csm-field-px);
    border: var(--vu-border-width) solid var(--vu-color-field-border);
    border-radius: var(--pg-radius);
    background-color: var(--vu-color-field);
    color: var(--vu-color-field-foreground, var(--vu-color-foreground));
    cursor: pointer;
    user-select: none;
    font-family: inherit;
    font-size: var(--vu-csm-action-font-size);
    font-weight: var(--vu-font-weight-medium);
    font-variant-numeric: tabular-nums;
    transition:
      border-color var(--vu-duration-normal) var(--vu-ease-out-cubic),
      box-shadow var(--vu-duration-normal) var(--vu-ease-out-cubic);
  }

  @media (hover: hover) {
    [part="trigger"]:hover:not(:disabled) {
      border-color: var(--vu-color-field-border-hover);
    }
  }

  [part="trigger"] .trigger-chevron {
    font-size: var(--vu-csm-field-icon-size);
    color: var(--vu-color-muted);
  }

  [part="trigger"]:focus-visible,
  [part="trigger"][aria-expanded="true"] {
    outline: none;
    box-shadow: var(--vu-focus-ring);
  }

  [part="jump-go"]:focus-visible {
    outline: none;
    box-shadow: var(--vu-focus-ring);
  }

  [part="menu"] {
    position: fixed;
    min-inline-size: var(--menu-overlay-min-inline-size);
    /* Physical: the popover controller writes viewport x / y (it already handles RTL alignment);
       a logical inline-start inset would read that x from the right edge in RTL. The UA
       [popover] inset:0 is cleared first, or RTL resolves the box from right:0 and ignores left. */
    inset: auto;
    left: var(--pg-picker-left, 0);
    top: var(--pg-picker-top, 0);
    margin: 0;
    max-block-size: var(--pg-picker-max-height);
    overflow-x: hidden;
    overflow-y: auto;
    background: var(--menu-overlay-bg);
    color: var(--menu-overlay-fg);
    box-shadow: var(--menu-overlay-shadow, var(--vu-shadow-surface));
    border-radius: var(--pg-menu-radius);
    border: var(--menu-overlay-border);
    padding: var(--pg-menu-pad);
    backdrop-filter: var(--menu-overlay-backdrop-filter, var(--vu-overlay-backdrop-filter));
    -webkit-backdrop-filter: var(--menu-overlay-backdrop-filter, var(--vu-overlay-backdrop-filter));
    display: flex;
    flex-direction: column;
    gap: var(--vu-space-half);
  }

  [part="menu"] button {
    display: flex;
    align-items: center;
    justify-content: center;
    border: var(--vu-border-width) solid transparent;
    --row-height: var(--menu-overlay-row-min-block-size);
    padding-block: var(--menu-overlay-row-pad-block);
    padding-inline: var(--menu-overlay-row-pad-inline);
    cursor: pointer;
    inline-size: 100%;
    text-align: center;
    font-variant-numeric: tabular-nums;
    font-size: var(--menu-overlay-row-font-size);
    font-family: inherit;
    box-sizing: border-box;
    ${menuPanelItemCorners}
    user-select: none;
  }

  /* Listbox rows: menu hover, accent-soft selection, inset focus (the menu scrolls). */
  ${rowStates({ row: '[part="menu"] button', indicator: false })}

  [part="progress"] {
    inline-size: 100%;
    block-size: var(--vu-space-0-75);
    background-color: var(--surface-tone-hover, var(--vu-color-surface-hover));
    border-radius: var(--vu-radius-sm);
    overflow: hidden;
    margin-block-start: var(--vu-space-1);
  }

  /* Full-width bar scaled to the progress (transform-only); grows from the inline start. */
  [part="fill"] {
    block-size: 100%;
    inline-size: 100%;
    background-color: var(--vu-color-accent);
    transform-origin: left center;
    scale: var(--pg-progress, 0%) 1;
    transition: scale var(--vu-duration-normal) var(--vu-ease-out-cubic);
  }

  :host(:dir(rtl)) [part="fill"] {
    transform-origin: right center;
  }

  ${forcedColorsIndicator('[part="fill"]')}

  @media (prefers-reduced-motion: reduce) {
    [part="trigger"],
    [part="trigger"] .trigger-chevron,
    [part="jump-input"],
    [part="fill"] {
      transition-duration: var(--vu-duration-instant);
    }
  }

  @media (prefers-reduced-transparency: reduce) {
    [part="overlay"] {
      background: var(--vu-color-surface);
    }
  }

  @media (prefers-contrast: more) {
    [part="jump-input"],
    [part="jump-go"],
    [part="menu"] {
      border-width: var(--vu-border-width-emphasis);
    }
  }

  @media (forced-colors: active) {
    [part="page"],
    [part="prev"],
    [part="next"],
    [part="trigger"],
    [part="jump-input"],
    [part="jump-go"] {
      border: var(--vu-border-width) solid CanvasText;
    }

    [part="trigger"]:focus-visible,
    [part="jump-go"]:focus-visible,
    [part="jump-input"]:focus-visible {
      outline: var(--vu-border-width-emphasis) solid Highlight;
      outline-offset: var(--vu-space-half);
      box-shadow: none;
    }
  }
`;
