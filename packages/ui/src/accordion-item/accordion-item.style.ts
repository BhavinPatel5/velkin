import { css } from "lit";
import { directionHost } from "../internals/styles/direction.css.js";
import { rowStates, rowStateTokens } from "../internals/styles/row-states.css.js";

/*
 * The header is an in-surface row: hover, press, inset focus ring, disabled and forced
 * colours come from the shared rowStates module (same tokens as list / tree rows).
 * The chevron is one glyph that rotates 180deg on the panel's duration and easing.
 */
export const accordionItemStyles = css`
  ${directionHost}
  ${rowStateTokens}

  :host {
    display: block;
    width: 100%;
    box-sizing: border-box;
    font-family: var(--vu-font-sans);
    color: var(--vu-color-surface-foreground);
    background: transparent;
    /* Header floor: the 44px touch target on touch screens; the accordion's row scale
       (28 / 36 / 44 by size) with a mouse or trackpad disclosure rows. */
    --row-height: var(--vu-min-touch-target);
  }

  @media (pointer: fine) {
    :host {
      --row-height: var(--vu-csm-row-min-block-size, var(--vu-row-height-md));
    }
  }

  /* Row separator, switched on by vu-accordion (--acc-item-separator) for every row but the last:
     a one-device-pixel line inset from the leading edge (--acc-hairline / --acc-sep-inset). */
  :host {
    position: relative;
  }
  :host::after {
    content: "";
    position: absolute;
    inset-inline: var(--acc-sep-inset, 0) 0;
    inset-block-end: 0;
    block-size: var(--acc-hairline, var(--vu-border-width));
    background: var(--acc-item-separator, transparent);
    pointer-events: none;
  }

  /* Disabled dims the header (rowStates) and the body here. The host keeps pointer events
     (rule 20); toggling is blocked in TS. A disabled vu-accordion relays disabled to its
     items and does not dim itself, so opacity never stacks. */
  :host([disabled]) .body {
    opacity: var(--vu-opacity-disabled-control);
  }

  [part="item"] {
    display: flex;
    flex-direction: column;
    width: 100%;
    box-sizing: border-box;
  }

  /* APG: the header button sits inside a heading; the wrapper adds no box styling. */
  [part="heading"] {
    display: block;
    margin: 0;
    width: 100%;
    font: inherit;
  }

  [part="header"] {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--acc-header-gap, var(--vu-space-3));
    width: 100%;
    padding-block: var(--acc-header-pad-block, var(--vu-space-3));
    padding-inline: var(--acc-header-pad-inline, var(--vu-space-3-5));
    text-align: start;
    cursor: var(--vu-cursor-interactive);
    user-select: none;
    -webkit-tap-highlight-color: transparent;
  }

  /* Inset ring (--vu-focus-ring-inset): solid / split clip with overflow: hidden. */
  ${rowStates({
    row: '[part="header"]',
    disabled: ':host([disabled]) [part="header"]',
    indicator: false,
  })}

  [part="header"]:focus-visible {
    z-index: var(--vu-z-raised);
  }

  @media (hover: hover) {
    :host(:not([disabled])) [part="header"]:hover [part="icon"],
    :host(:not([disabled])) [part="header"]:hover [part="start"] {
      color: var(--vu-color-surface-foreground);
    }
  }

  [part="start"] {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    min-inline-size: var(--acc-icon-size, var(--vu-font-size-lg));
    min-block-size: var(--acc-icon-size, var(--vu-font-size-lg));
    color: var(--vu-color-muted);
    transition: color var(--vu-duration-normal) var(--vu-ease-out-cubic);
  }

  [part="start"][hidden] {
    display: none;
  }

  :host:not(:has([slot="start"])) [part="start"] {
    display: none;
  }
  :host([data-vu-slots]:not([data-vu-slots~="start"])) [part="start"] {
    display: none;
  }

  .title-group {
    display: flex;
    flex-direction: column;
    flex: 1 1 auto;
    min-inline-size: 0;
  }

  [part="title"] {
    display: block;
    font-family: var(--vu-font-sans);
    font-size: var(--acc-title-font-size, var(--vu-font-size-md));
    font-weight: var(--vu-font-weight-medium);
    line-height: var(--vu-line-height-snug);
    letter-spacing: var(--vu-letter-spacing-normal);
    color: var(--vu-color-surface-foreground);
  }

  [part="sub-title"] {
    display: block;
    font-family: var(--vu-font-sans);
    font-size: var(--acc-subtitle-font-size, var(--vu-font-size-sm));
    font-weight: var(--vu-font-weight-normal);
    line-height: var(--vu-line-height-snug);
    letter-spacing: var(--vu-letter-spacing-normal);
    color: var(--vu-color-muted);
  }

  [part="sub-title"][hidden] {
    display: none;
  }

  :host:not(:has([slot="sub-title"])) [part="sub-title"] {
    display: none;
  }
  :host([data-vu-slots]:not([data-vu-slots~="sub-title"])) [part="sub-title"] {
    display: none;
  }

  [part="icon"] {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    min-inline-size: var(--acc-icon-size, var(--vu-font-size-lg));
    min-block-size: var(--acc-icon-size, var(--vu-font-size-lg));
    color: var(--vu-color-muted);
    font-size: var(--acc-icon-size, var(--vu-font-size-lg));
    transition: color var(--vu-duration-normal) var(--vu-ease-out-cubic);
  }

  .icon-slot {
    display: inline-flex;
    align-items: center;
    justify-content: center;
  }

  .icon-slot[hidden] {
    display: none;
  }

  /* One chevron, rotated on the panel's timing (a slotted collapse-icon swaps instead). */
  .icon-expand {
    transition: rotate var(--vu-duration-normal) var(--vu-ease-out-fluid);
  }

  :host([open]) .icon-expand {
    rotate: 180deg;
  }

  .body {
    display: grid;
    grid-template-rows: 0fr;
    overflow: hidden;
    transition: grid-template-rows var(--vu-duration-normal) var(--vu-ease-out-fluid);
    contain: layout paint style;
  }
  :host([open]) .body {
    grid-template-rows: 1fr;
  }

  .body-clip {
    min-block-size: 0;
    min-inline-size: 0;
    overflow: hidden;
  }

  [part="body"] {
    padding-block-start: var(--acc-body-pad-block-start, var(--vu-space-1));
    padding-block-end: var(--acc-body-pad-block-end, var(--vu-space-3));
    padding-inline-end: var(--acc-body-pad-inline, var(--vu-space-3-5));
    /* Default: indent under title when start is present; reset below when absent. */
    padding-inline-start: calc(
      var(--acc-body-pad-inline, var(--vu-space-3-5)) +
        var(--acc-icon-size, var(--vu-font-size-lg)) + var(--acc-header-gap, var(--vu-space-3))
    );
    font-family: var(--vu-font-sans);
    font-size: var(--acc-body-font-size, var(--vu-font-size-md));
    line-height: var(--vu-line-height-normal);
    color: var(--vu-color-surface-foreground);
    /* Same duration and easing as the row reveal, so text never vanishes before the box. */
    transition: opacity var(--vu-duration-normal) var(--vu-ease-out-fluid);
  }
  :host:not(:has([slot="start"])) [part="body"] {
    padding-inline-start: var(--acc-body-pad-inline, var(--vu-space-3-5));
  }
  :host([data-vu-slots]:not([data-vu-slots~="start"])) [part="body"] {
    padding-inline-start: var(--acc-body-pad-inline, var(--vu-space-3-5));
  }
  :host(:not([open])) [part="body"] {
    opacity: 0;
  }

  @media (prefers-reduced-motion: reduce) {
    [part="icon"],
    [part="start"],
    .icon-expand,
    .body,
    [part="body"] {
      transition-duration: var(--vu-duration-instant);
    }
  }

  @media (prefers-contrast: more) {
    [part="header"]:focus-visible {
      --row-focus-shadow: none;
      outline: var(--vu-border-width-emphasis) solid currentColor;
      outline-offset: calc(var(--vu-border-width-emphasis) * -1);
    }
  }

  @media (prefers-reduced-transparency: reduce) {
    :host([disabled]) .body {
      opacity: 1;
    }
    :host(:not([open])) [part="body"] {
      opacity: 1;
    }
  }
`;
