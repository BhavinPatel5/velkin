import { css } from "lit";
import { forcedColorsFocusRing } from "../internals/styles/forced-colors.css.js";
import {
  menuOverlayCohesionHost,
  menuOverlayCohesionSize,
} from "../internals/styles/menu-overlay-cohesion.css.js";
import { controlSizeMetricsTokens } from "../internals/styles/control-size-metrics.css.js";
import { directionHost } from "../internals/styles/direction.css.js";
import { rowStateTokens, rowStates } from "../internals/styles/row-states.css.js";

export const navPanelStyles = css`
  ${controlSizeMetricsTokens}
  ${directionHost}
  ${rowStateTokens}

  :host {
    display: flex;
    flex-direction: column;
    font-family: var(--vu-font-sans);
    -webkit-tap-highlight-color: transparent;
    inline-size: 100%;
    min-block-size: 0;
    --np-pad-y: var(--vu-space-2);
    --np-pad-x: var(--vu-space-3);
    --np-row-gap: var(--vu-space-2-5);
    --np-font: var(--vu-csm-chrome-font-size);
    --np-desc-font: var(--vu-font-size-xs);
    /* Selected must out-weigh hover (surface-hover, 8%): opaque surface-active (16%) plus an
       inline-start edge. Opaque, so reduced transparency keeps it. */
    --np-active-bg: var(--vu-color-surface-active);
    --np-active-fg: var(--vu-color-foreground);
    --np-active-edge: var(--vu-color-foreground);
    /* rowStates knobs follow the panel's colour props. */
    --row-selected-bg: var(--np-active-bg);
    --row-selected-fg: var(--np-active-fg);
    --row-selected-hover-bg: var(--np-active-bg);
    --row-indicator-color: var(--np-active-edge);
    --row-fg: var(--vu-color-foreground);
    --np-panel-bg: transparent;
    --np-panel-fg: var(--vu-color-foreground);
    --np-body-pad-y: 0;
    --np-body-pad-x: 0;
    ${menuOverlayCohesionHost}
  }

  ${menuOverlayCohesionSize}

  :host([collapsed]) {
    inline-size: var(--nav-panel-width-collapsed, calc(var(--vu-spacing) * 13));
  }

  :host([size="sm"]) {
    --np-pad-y: var(--vu-space-1-5);
    --np-pad-x: var(--vu-space-2);
    --np-row-gap: var(--vu-space-2);
    --np-desc-font: var(--vu-font-size-xs);
  }

  :host([size="lg"]) {
    --np-pad-y: var(--vu-space-3);
    --np-pad-x: var(--vu-space-4);
    --np-row-gap: var(--vu-space-3-5);
    --np-desc-font: var(--vu-font-size-sm);
  }

  [part="panel"] {
    position: relative;
    display: flex;
    flex-direction: column;
    gap: var(--vu-space-1);
    flex: 1 1 auto;
    min-block-size: 0;
    min-inline-size: 0;
    color: var(--np-panel-fg);
    background: var(--np-panel-bg);
  }

  [part="body"] {
    position: relative;
    isolation: isolate;
    overflow-y: auto;
    overflow-x: hidden;
    padding: var(--np-body-pad-y) var(--np-body-pad-x);
    outline: none;
    flex: 1 1 auto;
    min-block-size: 0;
  }

  /* The scroll body only takes focus as a fallback (no row); inset ring, it clips. */
  [part="body"]:focus-visible {
    outline: none;
    box-shadow: var(--vu-focus-ring-inset);
  }

  ${forcedColorsFocusRing('[part="body"]:focus-visible', "calc(-1 * var(--vu-border-width-emphasis))")}

  :host([collapsed]) [part="body"] {
    padding-inline: var(--vu-space-2);
  }

  [part="prepend"],
  [part="append"] {
    display: block;
  }

  [part="prepend"][hidden],
  [part="append"][hidden] {
    display: none;
  }

  :host:not(:has([slot="prepend"])) [part="prepend"],
  :host([collapsed]) [part="prepend"] {
    display: none;
  }
  :host([data-vu-slots]:not([data-vu-slots~="prepend"])) [part="prepend"] {
    display: none;
  }

  :host:not(:has([slot="append"])) [part="append"],
  :host([collapsed]) [part="append"],
  :host([data-vu-slots]:not([data-vu-slots~="append"])) [part="append"] {
    display: none;
  }

  [part="groups"][hidden],
  [part="flat"][hidden] {
    display: none;
  }

  vu-icon {
    display: inline-flex;
    inline-size: 1em;
    block-size: 1em;
    flex-shrink: 0;
  }

  [part="row"] {
    display: flex;
    align-items: center;
    gap: var(--np-row-gap);
    padding: var(--np-pad-y) var(--np-pad-x);
    margin: var(--vu-space-1) 0;
    border-radius: var(--vu-control-radius-sm);
    font-weight: var(--vu-font-weight-normal);
    font-size: var(--np-font);
    font-family: inherit;
    text-decoration: none;
    cursor: pointer;
    border: none;
    inline-size: 100%;
    text-align: start;
  }

  /* Row paint + hover / press / selected (sidebar: inset pill fill, no edge bar) / inset
     focus / disabled. */
  ${rowStates({
    row: '[part="row"]',
    selected: '[part="row"][data-active]',
    disabled: '[part="row"][data-disabled]',
    indicator: false,
  })}
  ${rowStates({ row: '[part="heading"]', indicator: false })}

  /* The pill on its way to the pressed row; the rows leave theirs out meanwhile. */
  .mark {
    z-index: -1;
    border-radius: var(--vu-control-radius-sm);
    background: var(--np-active-bg);
    transition: background-color var(--vu-duration-normal) var(--vu-ease-out-cubic);
  }
  [part="row"][data-active],
  [data-gliding] [part="row"] {
    transition-property: color, box-shadow;
  }
  @media not (forced-colors: active) {
    [data-gliding] [part="row"][data-active]:not([aria-checked]) {
      background-color: transparent;
    }
  }

  /* A label that stays behind to fade while the panel is already an icon rail. */
  .leaving-label {
    position: absolute;
    inset: 0 auto auto 0;
    box-sizing: border-box;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    pointer-events: none;
  }

  /* A collapsible heading stays muted on hover (only its tint changes), like the header. */
  [part="heading"] {
    --row-fg: var(--vu-color-muted);
  }

  [part="heading"] [part="chevron"] {
    font-size: var(--np-desc-font);
  }

  /* Sidebar: the current row is a gray pill; while the sidebar holds keyboard focus it turns
     to the accent fill with white text (the active-selection colour). */
  :host(:focus-within) {
    --np-active-bg: var(--vu-color-accent);
    --np-active-fg: var(--vu-color-accent-foreground);
  }
  /* On the accent fill, secondary text (badge, description) follows the row's white at reduced
     strength instead of staying gray on blue. */
  :host(:focus-within) [part="row"][data-active] :is([part="badge"], [part="description"]) {
    color: color-mix(in oklab, var(--np-active-fg) 80%, transparent);
  }

  :host([collapsed]) [part="row"] {
    justify-content: center;
    padding: var(--np-pad-y);
    gap: 0;
  }

  :host([collapsed]) vu-tooltip {
    display: block;
    inline-size: 100%;
  }

  :host([collapsed]) vu-tooltip::part(trigger) {
    display: block;
    inline-size: 100%;
  }

  [part="row"][data-disabled] {
    pointer-events: none;
  }

  [part="stack"] {
    display: flex;
    flex-direction: column;
    gap: var(--vu-space-half);
    flex: 1 1 auto;
    min-inline-size: 0;
  }

  [part="label"] {
    font-weight: var(--vu-font-weight-normal);
    line-height: var(--vu-line-height-snug, 1.35);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  [part="description"] {
    font-size: var(--np-desc-font);
    color: var(--vu-color-muted);
    line-height: var(--vu-line-height-normal, 1.4);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  [part="badge"] {
    flex-shrink: 0;
    font-size: var(--np-desc-font);
    color: var(--vu-color-muted);
    font-variant-numeric: tabular-nums;
  }

  [part="fallback"] {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    inline-size: 1.25em;
    block-size: 1.25em;
    border-radius: var(--vu-radius-sm);
    background: var(--surface-tone-hover, var(--vu-color-surface-hover));
    font-size: var(--np-desc-font);
    font-weight: var(--vu-font-weight-semibold);
    text-transform: uppercase;
  }

  [part="group-content"] [part="row"] {
    padding-inline-start: var(--vu-space-6);
  }

  :host([collapsed]) [part="group-content"] [part="row"] {
    padding-inline-start: var(--np-pad-y);
  }

  [part="list"],
  [part="group-content"] ul {
    list-style: none;
    margin: 0;
    padding: 0;
  }

  /* Section headers and collapsible group headings share one style, as desktop sidebars:
     small, semibold, muted, title case ("Favorites", not "FAVORITES"). */
  [part="header"] {
    display: block;
    font-size: var(--np-desc-font);
    font-weight: var(--vu-font-weight-semibold);
    line-height: var(--vu-line-height-snug, 1.35);
    color: var(--vu-color-muted);
    padding: var(--vu-space-3) var(--np-pad-x) var(--vu-space-1);
    user-select: none;
  }

  [part="heading"] {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--vu-space-2);
    font-weight: var(--vu-font-weight-semibold);
    padding: var(--vu-space-3) var(--np-pad-x) var(--vu-space-1);
    font-size: var(--np-desc-font);
    line-height: var(--vu-line-height-snug, 1.35);
    color: var(--vu-color-muted);
    font-family: inherit;
    cursor: pointer;
    user-select: none;
    border-radius: var(--vu-control-radius-sm);
    border: none;
    inline-size: 100%;
    text-align: start;
  }

  /* Rail mode is icon-only — no text headings, headers, dividers, or letter fallbacks. */
  :host([collapsed]) [part="heading"],
  :host([collapsed]) [part="header"],
  :host([collapsed]) [part="divider"],
  :host([collapsed]) [part="fallback"] {
    display: none;
  }

  [part="icon"] {
    font-size: var(--vu-csm-action-icon-size);
  }

  [part="state"] {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    pointer-events: none;
  }

  [part="divider"] {
    padding-block: var(--vu-space-1);
    padding-inline: var(--np-pad-x);
  }

  [part="divider"] vu-divider {
    --divider-color: color-mix(in oklab, var(--vu-color-foreground) 14%, transparent);
    --divider-margin: 0;
  }

  [part="icon"][data-position="end"] {
    margin-inline-start: auto;
  }

  :host([collapsed]) [part="icon"][data-position="end"] {
    margin-inline-start: 0;
  }

  [part="chevron"] {
    transition: none;
  }

  [part="heading"][aria-expanded="true"] [part="chevron"] {
    rotate: 180deg;
  }

  /* Accordion collapse via grid rows (0fr / 1fr): no measured max-height, no idle will-change. */
  [part="group-content"] {
    display: grid;
    grid-template-rows: 1fr;
    opacity: 1;
  }

  [part="group-content"] > .group-inner {
    min-block-size: 0;
    overflow: hidden;
  }

  [part="group-content"][data-collapsed] {
    grid-template-rows: 0fr;
    opacity: 0;
    pointer-events: none;
  }

  :host([data-ready]) [part="group-content"] {
    transition:
      grid-template-rows var(--vu-duration-normal) var(--vu-ease-out-cubic),
      opacity var(--vu-duration-fast) var(--vu-ease-out-cubic);
  }

  :host([data-ready]) [part="chevron"] {
    transition: rotate var(--vu-duration-fast) var(--vu-ease-out-cubic);
  }

  @media (prefers-reduced-motion: reduce) {
    :host,
    [part="row"],
    [part="group-content"],
    [part="chevron"],
    .mark {
      transition-duration: var(--vu-duration-instant);
    }
  }

  @media (prefers-contrast: more) {
    :host {
      --row-focus-ring:
        inset 0 0 0 var(--vu-border-width-emphasis) var(--vu-color-focus),
        inset 0 0 0 calc(var(--vu-border-width-emphasis) * 2) var(--vu-color-background);
    }
  }

  /* Reduced transparency: the default selected fill (surface-active) is already opaque. */
  @media (prefers-reduced-transparency: reduce) {
    [part="panel"] {
      backdrop-filter: none;
    }
  }

  /* Forced colours: rowStates paints selected rows Highlight / HighlightText and keeps an
     outline focus ring; collapsed-group chevrons follow CanvasText. */
  @media (forced-colors: active) {
    [part="chevron"] {
      color: CanvasText;
    }
    /* The selected row opts out of recolouring, so its muted parts need the pair spelled out. */
    :host
      [part="row"][data-active][data-active]
      :is([part="icon"], [part="badge"], [part="description"], [part="chevron"], vu-icon) {
      color: HighlightText;
    }
  }
`;
