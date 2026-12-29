import { css } from "lit";
import { directionHost } from "../internals/styles/direction.css.js";
import { drawnMarkStyles } from "../internals/styles/drawn-mark.css.js";
import {
  forcedColorsConnector,
  forcedColorsIndicator,
} from "../internals/styles/forced-colors.css.js";
import {
  stepsVerticalPanelBorderStyles,
  stepsVerticalPanelStyles,
  stepsVerticalRailStyles,
} from "./steps.vertical.style.js";

export const stepsSharedStyles = css`
  ${drawnMarkStyles}

  .node {
    position: relative;
    box-sizing: border-box;
    display: inline-grid;
    place-items: center;
    width: var(--steps-node-size, var(--vu-space-6));
    height: var(--steps-node-size, var(--vu-space-6));
    border: var(--steps-node-border, var(--vu-border-width)) solid var(--vu-color-control-border);
    border-radius: var(--vu-radius-full);
    font-weight: var(--vu-font-weight-semibold, 600);
    line-height: var(--vu-line-height-none, 1);
    font-size: var(--steps-node-fs, var(--vu-font-size-sm));
    background: transparent;
    transition:
      border-color var(--steps-anim-ms, var(--vu-duration-normal))
        var(--steps-anim-ease, var(--vu-ease-out-cubic)),
      background-color var(--steps-anim-ms, var(--vu-duration-normal))
        var(--steps-anim-ease, var(--vu-ease-out-cubic)),
      color var(--steps-anim-ms, var(--vu-duration-normal))
        var(--steps-anim-ease, var(--vu-ease-out-cubic));
    flex: 0 0 auto;
  }

  /*
   * Step-state recipe: complete = filled accent + check; current = accent outline + accent
   * number (aria-current names it); upcoming = grey outline, muted label; error = danger
   * fill + paired fg and wins over "current" (an errored step is usually the current one).
   */
  .node.completed {
    border-color: var(--vu-color-accent);
    color: var(--vu-color-accent-foreground);
    background: var(--vu-color-accent);
  }

  .node.process,
  .step-btn[aria-current="step"] .node:where(:not(.error):not(.completed)) {
    border-color: var(--vu-color-accent);
    color: var(--vu-color-accent-text);
  }

  .node.error {
    border-color: var(--vu-color-danger);
    color: var(--vu-color-danger-foreground);
    background: var(--vu-color-danger);
  }

  .node.wait {
    border-color: var(--vu-color-border);
    color: var(--vu-color-muted);
  }
  .step-btn:not([aria-current="step"]):has(.node.wait) .label {
    color: var(--vu-color-muted);
  }

  .node .error-icon {
    display: none;
  }

  .node.show-error-icon .error-icon {
    display: inline-grid;
  }

  .icon {
    display: inline-grid;
    place-items: center;
    width: var(--steps-icon-size, var(--vu-space-4));
    height: var(--steps-icon-size, var(--vu-space-4));
    line-height: var(--vu-line-height-none);
  }

  vu-icon {
    display: inline-block;
    width: 1em;
    height: 1em;
  }

  .node .number,
  .node .bullet,
  .node .regular-icon,
  .node .checked-icon {
    display: none;
  }

  .node.show-number .number,
  .node.show-bullet .bullet,
  .node.show-regular-icon .regular-icon,
  .node.show-checked-icon .checked-icon {
    display: inline-grid;
  }

  /* A done step still holds what it showed before, for the moment it turns into the mark. */
  .node > * {
    grid-area: 1 / 1;
  }
  .before {
    visibility: hidden;
  }
  .checked-icon .drawn-mark {
    font-size: var(--steps-icon-size, var(--vu-space-4));
  }
  .checked-icon .drawn-mark[data-drawn] path {
    transition-delay: var(--steps-mark-delay, var(--vu-duration-instant));
  }

  .labels {
    display: flex;
    flex-direction: column;
    min-inline-size: 0;
  }

  .label {
    font-size: var(--steps-label-fs, var(--vu-font-size-sm));
    font-weight: var(--vu-font-weight-semibold, 600);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .sub {
    font-size: var(--steps-sub-fs, var(--vu-font-size-xs));
    color: var(--vu-color-muted);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .optional {
    font-size: var(--steps-sub-fs, var(--vu-font-size-xs));
    color: var(--vu-color-muted);
    font-weight: var(--vu-font-weight-normal, 400);
  }

  .labels-below {
    align-items: center;
    text-align: center;
  }

  .step-btn-below {
    flex-direction: column;
    align-items: center;
    text-align: center;
    gap: var(--steps-label-gap, var(--vu-space-1-5));
  }

  .step-btn {
    display: inline-flex;
    align-items: center;
    gap: var(--steps-label-gap, var(--vu-space-2-5));
    padding: var(--vu-space-half) var(--vu-space-1);
    border: 0;
    background: transparent;
    color: inherit;
    cursor: pointer;
    width: max-content;
    flex-shrink: 0;
    text-align: start;
    font: inherit;
    border-radius: var(--vu-control-radius-sm);
    transition:
      opacity var(--vu-duration-normal) var(--vu-ease-out-cubic),
      scale var(--vu-duration-fast) var(--vu-ease-out-cubic);
  }

  /* Hover dims the step, press shrinks it: no fill behind a step. */
  @media (hover: hover) {
    .step-btn:hover:not([aria-disabled="true"]):not([aria-current="step"]) {
      opacity: 0.8;
    }
  }

  .step-btn:active:not([aria-disabled="true"]) {
    scale: 0.98;
  }

  .step-btn[aria-disabled="true"] {
    cursor: var(--vu-cursor-disabled, not-allowed);
    opacity: var(--vu-opacity-disabled-control);
  }

  /* Read-only is a progress display, not a disabled control: full contrast, no not-allowed cursor
     (only steps that are themselves disabled stay dimmed). */
  .step-btn.step-btn-readonly[aria-disabled="true"] {
    cursor: default;
    opacity: 1;
  }

  .step-btn:focus-visible {
    outline: none;
  }

  .step-btn:focus-visible .node {
    box-shadow: var(--vu-focus-ring);
  }

  @media (forced-colors: active) {
    .step-btn:focus-visible .node {
      outline: var(--vu-border-width-emphasis) solid Highlight;
      outline-offset: var(--vu-border-width-emphasis);
      box-shadow: none;
    }

    /* Forced colours drop fills: complete = Highlight disc, current = Highlight ring, upcoming =
       GrayText ring, error = thick CanvasText ring (glyph keeps the ✕). */
    .node {
      forced-color-adjust: none;
      background: Canvas;
      color: CanvasText;
      border-color: GrayText;
    }

    .node.completed {
      background: Highlight;
      color: HighlightText;
      border-color: Highlight;
    }

    .node.process,
    .step-btn[aria-current="step"] .node:where(:not(.error):not(.completed)) {
      border-color: Highlight;
      color: CanvasText;
      box-shadow: none;
    }

    .node.error {
      border-color: CanvasText;
      border-width: calc(var(--vu-border-width-emphasis) * 1.5);
      color: CanvasText;
    }
  }

  /* One connector recipe for both orientations: width = node border, upcoming = a light rule. */
  .connector {
    position: relative;
    background: var(--steps-connector-color, var(--vu-color-separator));
    border-radius: var(--vu-radius-full);
    flex: 1 1 var(--vu-space-6);
    height: var(--steps-connector-width, var(--vu-border-width));
    min-inline-size: var(--vu-space-6);
    margin-block-start: var(--steps-connector-margin-block, 0);
  }

  .connector::after {
    content: "";
    position: absolute;
    inset: 0;
    /* Grows from the finished step: physical origin, flipped in RTL (inline-start is not a
       valid transform-origin keyword). */
    transform-origin: left center;
    transform: scaleX(0);
    background: var(--vu-color-accent);
    border-radius: inherit;
    /* Drains faster than it fills. */
    transition: transform var(--vu-duration-exit) var(--steps-anim-ease, var(--vu-ease-out-cubic));
  }

  :host(:dir(rtl)) .connector::after {
    transform-origin: right center;
  }

  .connector.active::after {
    transform: scaleX(1);
    transition-duration: var(--steps-anim-ms, var(--vu-duration-normal));
  }

  ${forcedColorsConnector(".connector")}
  ${forcedColorsIndicator(".connector.active::after")}

  @media (prefers-reduced-motion: reduce) {
    .connector::after,
    .connector.active::after,
    .step-btn {
      transition-duration: var(--vu-duration-instant);
    }

    .step-btn:active:not([aria-disabled="true"]) {
      scale: none;
    }
  }

  /* Opacity is not "transparency": keep the disabled dim and add a grayscale cue. */
  @media (prefers-reduced-transparency: reduce) {
    .step-btn[aria-disabled="true"]:not(.step-btn-readonly) {
      filter: grayscale(1);
    }
  }
`;

export const stepsStyles = css`
  ${directionHost}

  :host {
    display: block;
    width: 100%;
    color: var(--vu-color-foreground);
    font-family: var(--vu-font-sans);
    user-select: none;
    --steps-node-size: var(--vu-space-6);
    --steps-node-fs: var(--vu-font-size-sm);
    --steps-icon-size: var(--vu-space-4);
    --steps-node-border: var(--vu-border-width-emphasis);
    --steps-dot-size: var(--vu-space-2);
    --steps-label-fs: var(--vu-font-size-sm);
    --steps-sub-fs: var(--vu-font-size-xs);
    --steps-anim-ms: var(--vu-duration-normal);
    --steps-anim-ease: var(--vu-ease-out-cubic);
    --steps-gap: var(--vu-space-3);
    --steps-label-gap: var(--vu-space-2-5);
    --steps-wrap-pad-block: var(--vu-space-3);
    --steps-wrap-pad-inline: var(--vu-space-1);
    --steps-node-center: calc(var(--vu-space-1) + var(--steps-node-size) / 2);
    /* One connector width (= node border) and upcoming colour for horizontal + vertical. */
    --steps-connector-width: var(--steps-node-border);
    --steps-connector-color: var(--vu-color-separator);
    --steps-rail-width: var(--steps-connector-width);
    --steps-rail-gap: var(--vu-space-half);
    --steps-rail-inset: calc(var(--steps-node-center) - var(--steps-rail-width) / 2);
    --steps-rail-top: calc(var(--vu-space-half) + var(--steps-node-size) + var(--steps-rail-gap));
    --steps-content-inset: var(--steps-rail-inset);
    --steps-content-pad-inline: calc(
      var(--steps-node-size) / 2 + var(--steps-label-gap) + var(--steps-rail-width) / 2
    );
    --steps-connector-margin-block: 0;
  }

  :host([labelplacement="below"]) {
    --steps-connector-margin-block: calc(
      var(--vu-space-half) + var(--steps-node-size) / 2 - var(--vu-space-half) / 2
    );
  }

  ${stepsSharedStyles}

  .h-wrap {
    position: relative;
    overflow-x: auto;
    /* Inline pad keeps end-step focus rings from clipping under overflow-x. */
    padding: var(--steps-wrap-pad-block) var(--steps-wrap-pad-inline);
  }

  .h-steps slot[hidden],
  .v-list slot[hidden],
  .steps-nav[hidden],
  .h-panels[hidden] {
    display: none;
  }

  .h-steps {
    display: flex;
    align-items: center;
    gap: var(--steps-gap);
    min-inline-size: 0;
    width: 100%;
  }

  :host([labelplacement="below"]) .h-steps {
    align-items: flex-start;
  }

  /*
   * Slot mode: vu-step-item hosts are display: contents, so their headers,
   * connectors (row 1) and panels (row 2, spanning every column) are items of
   * this grid. Columns are set inline from the item count.
   */
  .h-steps.h-grid {
    display: grid;
    column-gap: var(--steps-gap);
    row-gap: 0;
    justify-content: stretch;
  }

  /* dots / progress variants: the item panels stack below the navigator. */
  .h-panels {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
  }

  :host([orientation="vertical"]) .v-list {
    position: relative;
    overflow: visible;
  }

  :host([orientation="vertical"]) .v-item {
    position: relative;
    overflow: visible;
    margin-bottom: var(--steps-gap);
  }

  :host([orientation="vertical"]) .v-header {
    position: relative;
    display: flex;
    align-items: flex-start;
    gap: var(--steps-gap);
  }

  :host([orientation="vertical"]) .step-btn {
    align-items: flex-start;
  }

  /* The first line is as tall as the number's circle, so both share one centre. */
  :host([orientation="vertical"]) .label {
    line-height: var(--steps-node-size);
  }

  :host([orientation="vertical"]) .v-item.last {
    margin-bottom: 0;
  }

  :host([orientation="vertical"]) {
    ${stepsVerticalPanelStyles}
    ${stepsVerticalPanelBorderStyles(".v-item")}
    ${stepsVerticalRailStyles(".v-item")}
  }

  @media (prefers-reduced-motion: reduce) {
    :host([orientation="vertical"]) .v-panel {
      transition-duration: var(--vu-duration-instant);
    }

    .dot-btn {
      transition-duration: var(--vu-duration-instant);
    }

    .dot-btn:active:not(:disabled):not([aria-disabled="true"]),
    .dot-btn[aria-current="step"] {
      scale: none;
    }
  }

  @media (forced-colors: active) {
    .dot-btn:focus-visible {
      outline: var(--vu-border-width-emphasis) solid Highlight;
      outline-offset: var(--vu-border-width-emphasis);
      box-shadow: none;
    }
  }

  ${forcedColorsIndicator(".dot-btn", "GrayText")}
  ${forcedColorsIndicator('.dot-btn[aria-current="step"]')}
  ${forcedColorsIndicator(".progress-fill")}

  @media (prefers-contrast: more) {
    .dot-btn {
      outline: var(--vu-border-width) solid transparent;
    }

    .dot-btn[aria-current="step"] {
      outline-color: var(--vu-color-accent);
    }
  }

  :host([size="sm"]) {
    --steps-node-size: var(--vu-space-5);
    --steps-node-fs: var(--vu-font-size-xs);
    --steps-icon-size: var(--vu-space-3);
    --steps-node-border: var(--vu-border-width-emphasis);
    --steps-dot-size: var(--vu-space-1-5);
    --steps-label-fs: var(--vu-font-size-xs);
    --steps-sub-fs: var(--vu-font-size-xs);
    --steps-gap: var(--vu-space-2);
    --steps-label-gap: var(--vu-space-1-5);
    --steps-wrap-pad-block: var(--vu-space-2);
    --steps-wrap-pad-inline: var(--vu-space-half);
  }

  :host([size="md"]) {
    --steps-node-size: var(--vu-space-6);
    --steps-node-fs: var(--vu-font-size-sm);
    --steps-icon-size: var(--vu-space-4);
    --steps-node-border: var(--vu-border-width-emphasis);
    --steps-dot-size: var(--vu-space-2);
    --steps-label-fs: var(--vu-font-size-sm);
    --steps-sub-fs: var(--vu-font-size-xs);
    --steps-gap: var(--vu-space-3);
    --steps-label-gap: var(--vu-space-2-5);
    --steps-wrap-pad-block: var(--vu-space-3);
    --steps-wrap-pad-inline: var(--vu-space-1);
  }

  :host([size="lg"]) {
    --steps-node-size: var(--vu-control-height-sm);
    --steps-node-fs: var(--vu-font-size-md);
    --steps-icon-size: var(--vu-space-5);
    --steps-node-border: var(--vu-border-width-emphasis);
    --steps-dot-size: var(--vu-space-2-5);
    --steps-label-fs: var(--vu-font-size-md);
    --steps-sub-fs: var(--vu-font-size-sm);
    --steps-gap: var(--vu-space-4);
    --steps-label-gap: var(--vu-space-3);
    --steps-wrap-pad-block: var(--vu-space-3-5);
    --steps-wrap-pad-inline: var(--vu-space-1-5);
  }

  :host([readonly]) .step-btn,
  :host([readonly]) .dot-btn {
    cursor: default;
    pointer-events: none;
  }

  .steps-nav {
    border: 0;
    padding: 0;
    margin: 0;
    min-inline-size: 0;
  }

  .dots-nav {
    display: flex;
    align-items: center;
    justify-content: center;
    /* Dot centre pitch >= the 24px hit box. */
    gap: calc(var(--vu-target-min) - var(--steps-dot-size, var(--vu-space-2)));
    padding: var(--vu-space-2) 0;
  }

  .dot-btn {
    position: relative;
    appearance: none;
    border: 0;
    padding: 0;
    width: var(--steps-dot-size, var(--vu-space-2));
    height: var(--steps-dot-size, var(--vu-space-2));
    border-radius: var(--vu-radius-full);
    background: var(--vu-color-muted);
    cursor: pointer;
    transition:
      background-color var(--steps-anim-ms) var(--steps-anim-ease),
      box-shadow var(--steps-anim-ms) var(--steps-anim-ease),
      scale var(--vu-duration-fast) var(--vu-ease-out-cubic);
  }

  /* 24px hit box around the small visual dot (WCAG 2.5.8); the dots gap keeps boxes apart. */
  .dot-btn::before {
    content: "";
    position: absolute;
    inset: calc((var(--steps-dot-size, var(--vu-space-2)) - var(--vu-target-min)) / 2);
    border-radius: var(--vu-radius-full);
  }

  @media (hover: hover) {
    .dot-btn:hover:not(:disabled):not([aria-disabled="true"]):not([aria-current="step"]) {
      background: color-mix(in oklab, var(--vu-color-muted) 70%, var(--vu-color-foreground));
    }
    .dot-btn[aria-current="step"]:hover:not(:disabled):not([aria-disabled="true"]) {
      background: var(--vu-color-accent-hover);
    }
  }

  .dot-btn:focus-visible {
    outline: none;
    box-shadow: var(--vu-focus-ring);
  }

  .dot-btn[aria-current="step"] {
    background: var(--vu-color-accent);
    scale: 1.25;
  }

  /* Press inside the rule-71 budget (0.96), from the dot's resting scale. */
  .dot-btn:active:not(:disabled):not([aria-disabled="true"]) {
    scale: 0.96;
  }

  .dot-btn[aria-current="step"]:active:not(:disabled):not([aria-disabled="true"]) {
    scale: 1.2;
  }

  .dots-caption {
    text-align: center;
    font-size: var(--steps-label-fs, var(--vu-font-size-sm));
    color: var(--vu-color-muted);
    margin-bottom: var(--vu-space-2);
  }

  .progress-nav {
    padding: var(--vu-space-2) 0 var(--vu-space-3);
  }

  /* Same track tone as vu-pagination's progress bar. */
  .progress-track {
    height: var(--vu-space-1);
    border-radius: var(--vu-radius-full);
    background: var(--surface-tone-hover, var(--vu-color-surface-hover));
    overflow: hidden;
  }

  /* Full-width bar scaled to the progress (transform-only), growing from the inline start. */
  .progress-fill {
    width: 100%;
    height: 100%;
    background: var(--vu-color-accent);
    transform-origin: left center;
    scale: var(--steps-progress, 0%) 1;
    transition: scale var(--steps-anim-ms) var(--steps-anim-ease);
  }

  :host(:dir(rtl)) .progress-fill {
    transform-origin: right center;
  }

  .progress-caption {
    margin-top: var(--vu-space-2);
    font-size: var(--steps-label-fs, var(--vu-font-size-sm));
    color: var(--vu-color-muted);
    text-align: center;
  }

  @media (prefers-reduced-motion: reduce) {
    .progress-fill {
      transition-duration: var(--vu-duration-instant);
    }
  }
`;
