import { css } from "lit";
import {
  glassOverlayHost,
  glassReducedTransparency,
} from "../internals/styles/glass-surface.css.js";
import { iconButton, iconButtonTokens } from "../internals/styles/icon-button.css.js";
import { digitStyles } from "../internals/styles/rolling-digits.css.js";
import { overlaySurface, overlaySurfaceTokens } from "../internals/styles/overlay-surface.css.js";

export const actionBarStyles = css`
  ${glassOverlayHost}
  ${glassReducedTransparency}
  ${overlaySurfaceTokens}
  ${iconButtonTokens}
  ${digitStyles}

  :host {
    display: block;
    /* The bar reacts to the room it has, not to the window. */
    container-type: inline-size;
    /* A container has no width of its own: in a flex row the bar would be 0 wide. */
    contain-intrinsic-inline-size: 24rem;
    min-inline-size: 0;
    font-family: var(--vu-font-sans);
    --action-bar-offset: var(--vu-space-3);
    --action-bar-gap: var(--vu-space-2-5);
    --overlay-surface-pad: var(--vu-space-2);
    --icon-button-size: var(--vu-space-8);
    --icon-button-fg: color-mix(in oklab, currentColor 70%, transparent);
  }

  :host([hidden]) {
    display: none !important;
  }

  :host([placement="sticky"]) {
    position: sticky;
    inset-block-end: var(--action-bar-offset);
    z-index: var(--vu-z-sticky);
  }
  :host([placement="fixed"]) {
    position: fixed;
    inset-inline: var(--action-bar-offset);
    inset-block-end: calc(var(--action-bar-offset) + env(safe-area-inset-bottom, 0px));
    z-index: var(--vu-z-chrome);
  }
  /* The strip beside a floating bar stays click-through. */
  :host(:is([placement="sticky"], [placement="fixed"])) {
    pointer-events: none;
  }

  ${overlaySurface('[part="base"]')}

  [part="base"] {
    display: flex;
    align-items: center;
    gap: var(--action-bar-gap);
    inline-size: fit-content;
    max-inline-size: 100%;
    margin-inline: auto;
    pointer-events: auto;
    /* Enter and exit are animated by script. */
    transition: none;
  }
  [part="base"][hidden] {
    display: none;
  }

  /* In the flow it is a strip of the list, like the bulk bar of vu-data-table. */
  :host([placement="inline"]) [part="base"] {
    inline-size: auto;
    background: var(--vu-color-surface);
    color: var(--vu-color-surface-foreground);
    border-color: var(--vu-color-border);
    border-radius: var(--vu-radius-surface);
    box-shadow: none;
    backdrop-filter: none;
    -webkit-backdrop-filter: none;
  }

  [part="count"] {
    flex: none;
    font-size: var(--vu-font-size-sm);
    font-weight: var(--vu-font-weight-semibold);
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
    /* The summary takes its own direction ("1 selected" stays in order in an RTL page). */
    unicode-bidi: plaintext;
  }

  [part="actions"] {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--vu-space-2);
    min-inline-size: 0;
  }
  :host([placement="inline"]) [part="actions"] {
    flex: 1;
  }

  ${iconButton('[part="clear"]')}

  /* Wide: a capsule, with a hairline between the summary and the actions. */
  @container (min-width: 24.01rem) {
    [part="base"] {
      border-radius: var(--vu-radius-full);
    }
    [part="actions"] {
      padding-inline-start: var(--action-bar-gap);
      border-inline-start: var(--vu-border-width) solid var(--vu-color-separator);
    }
  }

  /* Narrow: the actions wrap below the summary instead of scrolling out of sight. */
  @container (max-width: 24rem) {
    [part="base"] {
      flex-wrap: wrap;
      row-gap: var(--vu-space-2);
    }
    [part="actions"] {
      flex: 1 1 100%;
    }
  }

  .visually-hidden {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    margin: -1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }

  @media (forced-colors: active) {
    [part="base"] {
      border: var(--vu-border-width) solid CanvasText;
    }
  }
`;
