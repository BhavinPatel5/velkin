import { css } from "lit";
import {
  forcedColorsFocusRing,
  forcedColorsSelected,
} from "../internals/styles/forced-colors.css.js";

export const documentTabsStyles = css`
  :host {
    display: block;
    box-sizing: border-box;
    font-family: var(--vu-font-sans);
    --doc-tabs-height: var(--vu-row-height-md);
    --doc-tabs-bg: var(--vu-color-background);
    /* White in light mode; in dark mode a step quieter than a segmented control's thumb. */
    --doc-tab-active-bg: color-mix(in oklab, var(--vu-color-segment) 45%, var(--vu-color-surface));
    --doc-tab-radius: calc(var(--vu-radius) * 0.8);
  }

  :host([hidden]) {
    display: none !important;
  }

  [part="base"] {
    display: flex;
    align-items: stretch;
    block-size: var(--doc-tabs-height);
    background: var(--doc-tabs-bg);
    border-block-end: var(--vu-border-width) solid var(--vu-color-separator);
  }

  [part="list"] {
    position: relative;
    flex: 1 1 auto;
    min-inline-size: 0;
    display: flex;
    align-items: stretch;
    gap: var(--vu-space-half);
    padding: var(--vu-space-1);
    overflow-x: auto;
    overflow-y: hidden;
    scrollbar-width: none;
    overscroll-behavior-x: contain;
  }

  [part="list"]::-webkit-scrollbar {
    display: none;
  }

  [part="end"] {
    display: flex;
    align-items: center;
    flex: 0 0 auto;
    padding-inline: var(--vu-space-1);
  }

  [part="end"]:not(:has(*)) {
    display: none;
  }

  .tab-wrap {
    position: relative;
    display: flex;
    align-items: center;
    flex: 0 0 auto;
    max-inline-size: 15rem;
    border-radius: var(--doc-tab-radius);
    color: var(--vu-color-muted);
    transition:
      background-color var(--vu-duration-fast) var(--vu-ease-out-cubic),
      color var(--vu-duration-fast) var(--vu-ease-out-cubic);
  }

  @media (hover: hover) {
    .tab-wrap:not(.selected):hover {
      background: var(--vu-color-fill-secondary);
      color: var(--vu-color-foreground);
    }
  }

  /* Active: a raised rounded tab, the same thumb as vu-tab. */
  .tab-wrap.selected {
    background: var(--doc-tab-active-bg);
    color: var(--vu-color-foreground);
    box-shadow: var(--vu-shadow-raised);
    transition-property: color;
  }

  /* The raised tab on its way to the pressed one; the tabs leave theirs out meanwhile. */
  .mark {
    border-radius: var(--doc-tab-radius);
    background: var(--doc-tab-active-bg);
    box-shadow: var(--vu-shadow-raised);
  }
  [data-gliding] .tab-wrap {
    transition-property: color;
  }
  [data-closing] .tab-wrap {
    transition: none;
  }
  @media not (forced-colors: active) {
    [data-gliding] .tab-wrap.selected {
      background: transparent;
      box-shadow: none;
    }
  }

  ${forcedColorsSelected(".tab-wrap.selected")}

  .tab {
    display: flex;
    align-items: center;
    gap: var(--vu-space-1-5);
    min-inline-size: 0;
    block-size: 100%;
    padding-inline: var(--vu-space-3) var(--vu-space-1);
    font-size: var(--vu-font-size-sm);
    cursor: default;
    outline: none;
    border-radius: inherit;
    user-select: none;
  }

  .tab-wrap:not(:has(.close)) .tab {
    padding-inline-end: var(--vu-space-3);
  }

  .tab:focus-visible {
    box-shadow: var(--vu-focus-ring-inset);
  }

  ${forcedColorsFocusRing(".tab:focus-visible", "calc(-1 * var(--vu-border-width-emphasis))")}

  /* The selected tab is already filled with Highlight. */
  @media (forced-colors: active) {
    .tab-wrap.selected .tab:focus-visible {
      outline-color: HighlightText;
    }
  }

  .icon {
    flex: 0 0 auto;
    font-size: 0.95em;
  }

  .label {
    min-inline-size: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .close {
    position: relative;
    display: inline-grid;
    place-items: center;
    flex: 0 0 auto;
    inline-size: 1.25rem;
    block-size: 1.25rem;
    margin-inline-end: var(--vu-space-1-5);
    padding: 0;
    border: 0;
    border-radius: var(--vu-radius-full);
    background: transparent;
    color: inherit;
    cursor: pointer;
  }

  .close > * {
    grid-area: 1 / 1;
  }

  .dot {
    inline-size: 8px;
    block-size: 8px;
    border-radius: var(--vu-radius-full);
    background: currentColor;
    opacity: 0;
  }

  .x {
    font-size: 0.85rem;
    opacity: 0;
  }

  /* Close shows on the active tab and on hover / focus; an unsaved tab shows its dot otherwise. */
  .tab-wrap.selected .x,
  .tab-wrap:hover .x,
  .tab-wrap:focus-within .x,
  .tab-wrap:focus-within .x {
    opacity: 1;
  }

  .tab-wrap.dirty .dot {
    opacity: 1;
  }

  .tab-wrap.dirty:is(:hover, :focus-within) .dot,
  .tab-wrap.dirty.selected:hover .dot {
    opacity: 0;
  }

  .tab-wrap.dirty.selected:not(:hover, :focus-within) .x {
    opacity: 0;
  }

  .close.static {
    cursor: default;
  }

  /* 24px hit area. */
  .close::before {
    content: "";
    position: absolute;
    inset: 50% auto auto 50%;
    inline-size: var(--vu-target-min);
    block-size: var(--vu-target-min);
    translate: -50% -50%;
  }

  @media (hover: hover) {
    .close:not(.static):hover {
      background: var(--vu-color-fill);
    }
  }

  @media (hover: none) {
    .x {
      opacity: 1;
    }

    .tab-wrap.dirty .dot {
      opacity: 0;
    }
  }

  .visually-hidden {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }

  @media (prefers-reduced-motion: reduce) {
    .tab-wrap {
      transition: none;
    }
  }
`;
