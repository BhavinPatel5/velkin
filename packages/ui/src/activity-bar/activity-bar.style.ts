import { css } from "lit";
import {
  forcedColorsFocusRing,
  forcedColorsSelected,
} from "../internals/styles/forced-colors.css.js";

export const activityBarStyles = css`
  :host {
    display: block;
    block-size: 100%;
    font-family: var(--vu-font-sans);
  }

  :host([hidden]) {
    display: none !important;
  }

  [part="base"] {
    position: relative;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    block-size: 100%;
    box-sizing: border-box;
    padding-block: var(--vu-space-1-5);
    inline-size: calc(var(--vu-spacing) * 12);
    border-inline-end: var(--vu-border-width) solid var(--vu-color-separator);
    background: var(--vu-color-surface-secondary);
  }

  .group {
    display: grid;
    justify-items: center;
    gap: var(--vu-space-1);
  }

  [part="item"] {
    position: relative;
    display: grid;
    place-items: center;
    inline-size: calc(var(--vu-spacing) * 9);
    block-size: calc(var(--vu-spacing) * 9);
    padding: 0;
    border: 0;
    border-radius: var(--vu-radius-md);
    background: transparent;
    color: var(--vu-color-muted);
    font-size: 1.25rem;
    cursor: pointer;
    transition:
      background-color var(--vu-duration-fast) var(--vu-ease-out-cubic),
      color var(--vu-duration-fast) var(--vu-ease-out-cubic);
  }

  /* The shown view: soft accent tile with an accent icon, as a sidebar selection. */
  [part="item"].pressed {
    background: var(--vu-color-accent-soft);
    color: var(--vu-color-accent-soft-foreground);
    transition-property: color;
  }

  /* The tile on its way to the pressed view; the views leave theirs out meanwhile. */
  .mark {
    border-radius: var(--vu-radius-md);
    background: var(--vu-color-accent-soft);
  }
  [data-gliding] [part="item"] {
    transition-property: color;
  }
  @media not (forced-colors: active) {
    [data-gliding] [part="item"].pressed {
      background: transparent;
    }
  }

  ${forcedColorsSelected('[part="item"].pressed')}

  @media (hover: hover) {
    [part="item"]:not(.pressed):hover {
      background: var(--vu-color-fill-secondary);
      color: var(--vu-color-foreground);
    }
  }

  [part="item"]:focus-visible {
    outline: none;
    box-shadow: var(--vu-focus-ring);
  }

  ${forcedColorsFocusRing('[part="item"]:focus-visible')}

  [part="badge"] {
    position: absolute;
    /* Outside the tile corner, so the count never covers the icon. */
    inset-block-start: -2px;
    inset-inline-end: -3px;
    min-inline-size: 0.875rem;
    padding-inline: 3px;
    border-radius: var(--vu-radius-full);
    background: var(--vu-color-accent);
    color: var(--vu-color-accent-foreground);
    font-size: 0.5625rem;
    font-weight: var(--vu-font-weight-semibold);
    line-height: 0.875rem;
    text-align: center;
    box-shadow: 0 0 0 1.5px var(--vu-color-surface-secondary);
  }

  @media (prefers-reduced-motion: reduce) {
    [part="item"] {
      transition-duration: var(--vu-duration-instant);
    }
  }
`;
