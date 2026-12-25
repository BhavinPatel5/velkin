import { css } from "lit";
import { controlSizeMetricsTokens } from "../internals/styles/control-size-metrics.css.js";
import { directionHost, mirrorInRtl } from "../internals/styles/direction.css.js";
import { iconButton, iconButtonTokens } from "../internals/styles/icon-button.css.js";
import { rowStates, rowStateTokens } from "../internals/styles/row-states.css.js";

/*
 * Row paint and state matrix come from the shared rowStates module: one row height per size
 * (--vu-row-height-*, same as menu / tree rows), hover, press tint, selected (accent-soft
 * fill + foreground; no edge bar — lists mark selection with the fill only), inset focus
 * ring, disabled and forced colours.
 * Component knobs (--li-*) alias into the module's --row-* vars.
 */
export const listItemStyles = css`
  ${controlSizeMetricsTokens}
  ${directionHost}
  ${rowStateTokens}
  ${iconButtonTokens}

  :host {
    display: block;
    font-family: var(--vu-font-sans);
    --li-gap: var(--vu-space-3);
    /* (row height - line box) / 2, so padding never makes a one-line row taller than its token. */
    --li-pad-y: var(--vu-space-2);
    --li-pad-x: var(--vu-space-3-5);
    --li-fs: var(--vu-font-size-sm);
    --li-hint-fs: var(--vu-font-size-xs);
    --li-line: var(--vu-line-height-sm);
    --li-fg: var(--vu-color-surface-foreground);
    --li-hint-fg: var(--vu-color-muted);
    --li-border: var(--vu-color-separator);
    /* Separators are an hairline: one device pixel at every density. */
    --li-hairline: var(--vu-border-width);
    /* Trailing disclosure chevron on link rows: the tertiary label (lighter than muted). */
    --li-chevron-fg: color-mix(in oklab, var(--vu-color-muted) 60%, transparent);
    --li-hover-bg: var(--surface-tone-hover, var(--vu-color-surface-hover));
    --li-selected-bg: var(--vu-color-accent-soft);
    --li-selected-fg: var(--vu-color-accent-soft-foreground);
    --li-selected-edge: var(--vu-color-accent);
    --li-focus-shadow: var(--vu-focus-ring-inset);
    --li-avatar-size: var(--vu-csm-action-min-block-size);

    --row-fg: var(--li-fg);
    --row-hover-bg: var(--li-hover-bg);
    --row-selected-bg: var(--li-selected-bg);
    --row-selected-fg: var(--li-selected-fg);
    --row-indicator-color: var(--li-selected-edge);
    --row-focus-ring: var(--li-focus-shadow);
  }

  /* Own size wins; otherwise the size relayed from vu-list (no host-context selector,
     which Firefox and Safari do not support). */
  :host([size="sm"]),
  :host(:not([size])[listsize="sm"]) {
    --li-gap: var(--vu-space-2);
    --li-pad-y: var(--vu-space-1-5);
    --li-pad-x: var(--vu-space-2-5);
    --li-fs: var(--vu-font-size-xs);
    --li-hint-fs: var(--vu-font-size-xs);
    /* The relay can't flip CSM; pin height when size lives on vu-list. */
    --li-avatar-size: var(--vu-control-height-sm);
    --row-height: var(--vu-row-height-sm);
  }

  :host([size="lg"]),
  :host(:not([size])[listsize="lg"]) {
    --li-gap: var(--vu-space-3-5);
    --li-pad-y: var(--vu-space-2);
    --li-pad-x: var(--vu-space-4);
    --li-fs: var(--vu-font-size-md);
    --li-hint-fs: var(--vu-font-size-sm);
    --li-line: var(--vu-line-height-md);
    --li-avatar-size: var(--vu-control-height-lg);
    --row-height: var(--vu-row-height-lg);
  }

  /* Disabled stays off the host (rule 20): rowStates dims the row; activation is blocked in TS.
     Slotted action controls must not stay clickable inside a disabled row. */
  :host([disabled]) [part="actions"] {
    pointer-events: none;
  }

  :host([data-subheader]) {
    cursor: default;
  }

  [part="subheader"] {
    display: block;
    font-size: var(--vu-font-size-xs);
    font-weight: var(--vu-font-weight-semibold);
    line-height: var(--vu-line-height-xs);
    letter-spacing: var(--vu-letter-spacing-wide);
    text-transform: uppercase;
    text-align: start;
    color: var(--vu-color-muted);
    padding: var(--vu-space-2) var(--li-pad-x);
    background: var(--vu-color-surface-secondary);
    /* Hairline rules above and below the band (inset shadows: borders cannot go under 1px). The top
       one closes the group above and paints over the previous row's inset separator. */
    box-shadow:
      inset 0 calc(-1 * var(--li-hairline)) 0 var(--li-border),
      0 calc(-1 * var(--li-hairline)) 0 var(--li-border);
    position: sticky;
    top: 0;
    z-index: 1;
  }

  :host(:first-child) [part="subheader"] {
    box-shadow: inset 0 calc(-1 * var(--li-hairline)) 0 var(--li-border);
  }

  @media (min-resolution: 2dppx) {
    :host {
      --li-hairline: calc(var(--vu-border-width) / 2);
    }
  }
  @media (min-resolution: 3dppx) {
    :host {
      --li-hairline: calc(var(--vu-border-width) / 3);
    }
  }

  [part="base"] {
    display: flex;
    align-items: center;
    gap: var(--li-gap);
    width: 100%;
    box-sizing: border-box;
    padding: var(--li-pad-y) var(--li-pad-x);
    border: 0;
    /* The inset separator (stack::after) runs on to the row's inline end; clip it there. */
    overflow-x: clip;
    font: inherit;
    font-size: var(--li-fs);
    line-height: var(--li-line);
    text-align: start;
    text-decoration: none;
    cursor: pointer;
  }

  ${rowStates({
    row: '[part="base"]',
    selected: ':host([selected]) [part="base"]',
    disabled: ':host([disabled]) [part="base"]',
    indicator: false,
  })}

  [part="base"]:focus-visible {
    position: relative;
    z-index: 1;
  }

  [part="start"] {
    display: flex;
    align-items: center;
    flex-shrink: 0;
  }

  [part="start"][hidden] {
    display: none;
  }

  :host:not(:has([slot="start"])) [part="start"]:not(.has-fallback) {
    display: none;
  }
  :host([data-vu-slots]:not([data-vu-slots~="start"])) [part="start"]:not(.has-fallback) {
    display: none;
  }

  [part="stack"] {
    position: relative;
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-self: stretch;
    gap: var(--vu-space-half);
  }

  /*
   * list separator: a hairline inset to the text's leading edge (never under a leading
   * icon or avatar) that runs on to the row's trailing edge. Drawn from the text stack so the
   * inset follows whatever sits in the start slot; [part="base"] clips the far end.
   */
  [part="stack"]::after {
    content: "";
    position: absolute;
    inset-block-end: calc(-1 * var(--li-pad-y));
    inset-inline-start: 0;
    inset-inline-end: -100vw;
    block-size: var(--li-hairline);
    background: var(--li-border);
    pointer-events: none;
  }

  :host(:last-child) [part="stack"]::after {
    display: none;
  }

  [part="label"] {
    min-width: 0;
  }

  [part="hint"] {
    display: block;
    font-size: var(--li-hint-fs);
    line-height: var(--vu-line-height-xs);
    color: var(--li-hint-fg);
  }

  [part="hint"][hidden] {
    display: none;
  }

  :host:not(:has([slot="hint"])) [part="hint"]:not(.has-text) {
    display: none;
  }
  :host([data-vu-slots]:not([data-vu-slots~="hint"])) [part="hint"]:not(.has-text) {
    display: none;
  }

  [part="actions"] {
    display: flex;
    align-items: center;
    gap: var(--vu-space-2);
    flex-shrink: 0;
    margin-inline-start: auto;
  }

  [part="actions"][hidden] {
    display: none;
  }

  :host:not(:has([slot="actions"])) [part="actions"] {
    display: none;
  }
  :host([data-vu-slots]:not([data-vu-slots~="actions"])) [part="actions"] {
    display: none;
  }

  /* A selected option ends with an accent checkmark (choice lists), so selection is never
     shown by colour alone. */
  .check {
    flex-shrink: 0;
    margin-inline-start: auto;
    font-size: var(--li-fs);
    color: var(--vu-color-accent-text);
  }

  /* Rows that navigate (href) end with a tertiary disclosure chevron, as in lists. */
  .chevron {
    flex-shrink: 0;
    font-size: var(--li-hint-fs);
    color: var(--li-chevron-fg);
  }

  ${mirrorInRtl(".chevron")}

  /* Swipe actions hang outside the row's edges and travel with it; the host clips them. */
  :host([data-vu-slots*="swipe-"]) {
    overflow-x: clip;
    --row-transition:
      background-color var(--vu-duration-normal) var(--vu-ease-out-cubic),
      color var(--vu-duration-normal) var(--vu-ease-out-cubic),
      box-shadow var(--vu-duration-normal) var(--vu-ease-out-cubic),
      translate var(--vu-duration-normal) var(--vu-ease-out-fluid);
    --icon-button-fg: var(--vu-color-muted);
  }

  :host([data-vu-slots*="swipe-"]) [part="base"] {
    position: relative;
    overflow: visible;
    translate: calc(var(--vu-dir) * var(--li-swipe-x, 0px)) 0;
  }

  [part="base"].swiping {
    transition: none;
    user-select: none;
  }

  .swipe-actions {
    position: absolute;
    inset-block: 0;
    display: flex;
    align-items: center;
    gap: var(--vu-space-2);
    padding-inline: var(--vu-space-2);
    background: var(--vu-color-surface-secondary);
    color: var(--vu-color-surface-foreground);
    cursor: auto;
    /* Closed actions are out of the tab order and hidden from assistive technology. */
    visibility: hidden;
    transition: visibility 0s var(--vu-duration-normal);
  }

  [part="swipe-start"] {
    inset-inline-end: 100%;
  }

  [part="swipe-end"] {
    inset-inline-start: 100%;
  }

  :host([swipeopen="start"]:not([disabled])) [part="swipe-start"],
  :host([swipeopen="end"]:not([disabled])) [part="swipe-end"],
  .swiping .swipe-actions {
    visibility: visible;
    transition-delay: 0s;
  }

  ${iconButton(".swipe-toggle")}

  @media (prefers-reduced-motion: reduce) {
    .swipe-actions {
      transition-delay: 0s;
    }
  }

  @media (prefers-contrast: more) {
    [part="base"]:focus-visible {
      --row-focus-shadow: inset 0 0 0 calc(var(--vu-border-width-emphasis) * 2)
        var(--vu-color-focus);
    }
  }

  /* accent-soft is translucent: use an opaque equivalent. */
  @media (prefers-reduced-transparency: reduce) {
    :host {
      --li-selected-bg: color-mix(in oklab, var(--vu-color-accent) 15%, var(--vu-color-surface));
    }
  }

  @media (forced-colors: active) {
    [part="stack"]::after {
      background: CanvasText;
    }

    .chevron {
      color: CanvasText;
    }

    .check {
      color: Highlight;
    }

    [part="subheader"] {
      border-block-end: var(--vu-border-width) solid CanvasText;
      background: Canvas;
      color: CanvasText;
    }

    [part="hint"] {
      color: GrayText;
    }
  }
`;
