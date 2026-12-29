import { css } from "lit";
import { digitStyles } from "../internals/styles/rolling-digits.css.js";
import { collapseWhenSlotMissing } from "../internals/styles/slot-collapse.css.js";

export const statStyles = css`
  ${digitStyles}

  :host {
    display: block;
    box-sizing: border-box;
    min-inline-size: 0;
    font-family: var(--vu-font-sans);
    color: var(--vu-color-foreground);
    --stat-pad: var(--vu-space-3-5);
    --stat-gap: var(--vu-space-1);
    --stat-label-size: var(--vu-font-size-sm);
    --stat-value-size: var(--vu-font-size-2xl);
  }

  :host([hidden]) {
    display: none !important;
  }

  :host([size="sm"]) {
    --stat-pad: var(--vu-space-2-5);
    --stat-gap: var(--vu-space-half);
    --stat-label-size: var(--vu-font-size-xs);
    --stat-value-size: var(--vu-font-size-xl);
  }
  :host([size="lg"]) {
    --stat-pad: var(--vu-space-5);
    --stat-gap: var(--vu-space-1-5);
    --stat-label-size: var(--vu-font-size-md);
    --stat-value-size: calc(var(--vu-font-size-2xl) * 1.25);
  }

  [part="base"] {
    display: flex;
    flex-direction: column;
    gap: var(--stat-gap);
    box-sizing: border-box;
    block-size: 100%;
    padding: var(--stat-pad);
    border: var(--vu-border-width) solid transparent;
    border-radius: var(--vu-radius-surface);
  }
  :host([variant="elevated"]) [part="base"] {
    border-color: var(--vu-color-border);
    background: var(--vu-color-surface);
    color: var(--vu-color-surface-foreground);
    box-shadow: var(--vu-shadow-surface);
  }
  :host([variant="soft"]) [part="base"] {
    background: var(--vu-color-fill-secondary);
  }

  [part="header"] {
    display: flex;
    align-items: center;
    gap: var(--vu-space-2);
    min-inline-size: 0;
  }

  [part="icon"] {
    display: inline-flex;
    flex: none;
    font-size: 1.25em;
    color: var(--vu-color-muted);
  }
  ${collapseWhenSlotMissing("icon", '[part="icon"]:not(.has-icon)')}

  [part="label"] {
    flex: 1 1 auto;
    min-inline-size: 0;
    overflow-wrap: anywhere;
    font-size: var(--stat-label-size);
    font-weight: var(--vu-font-weight-medium);
    line-height: var(--vu-line-height-snug);
    color: var(--vu-color-muted);
  }

  [part="actions"] {
    display: inline-flex;
    flex: none;
    align-items: center;
    gap: var(--vu-space-1);
  }
  ${collapseWhenSlotMissing("actions", '[part="actions"]')}

  .figures {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: var(--vu-space-1) var(--vu-space-2);
    min-inline-size: 0;
  }

  [part="value"] {
    min-inline-size: 0;
    overflow-wrap: anywhere;
    font-size: var(--stat-value-size);
    font-weight: var(--vu-font-weight-semibold);
    line-height: var(--vu-line-height-tight);
    font-variant-numeric: tabular-nums;
  }

  .trend {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--vu-space-1) var(--vu-space-2);
    font-size: var(--stat-label-size);
    line-height: var(--vu-line-height-snug);
  }

  [part="change"] {
    /* Holds the hidden text, which would lengthen the page from inside a scroll box. */
    position: relative;
    display: inline-flex;
    align-items: center;
    gap: var(--vu-space-half);
    padding: var(--vu-space-half) var(--vu-space-1-5);
    border-radius: var(--vu-radius-full);
    font-size: var(--vu-font-size-xs);
    line-height: var(--vu-line-height-snug);
    font-weight: var(--vu-font-weight-medium);
    font-variant-numeric: tabular-nums;
    --stat-change-bg: var(--vu-color-fill-secondary);
    /* The tint sits on the surface colour, so it keeps 4.5:1 on the grey soft variant too. */
    background: linear-gradient(var(--stat-change-bg) 0 0), var(--vu-color-surface);
    color: var(--vu-color-foreground);
  }
  [part="change"].good {
    --stat-change-bg: var(--vu-color-success-soft);
    color: var(--vu-color-success-soft-foreground);
  }
  [part="change"].bad {
    --stat-change-bg: var(--vu-color-danger-soft);
    color: var(--vu-color-danger-soft-foreground);
  }
  /* The arrow slides in from outside its own box. */
  .arrow {
    display: inline-flex;
    overflow: hidden;
  }

  /* "+12%" keeps its sign in front inside a right-to-left page. */
  .figure {
    unicode-bidi: plaintext;
  }

  [part="description"] {
    color: var(--vu-color-muted);
  }

  [part="progress"] {
    display: block;
    margin-block-start: var(--vu-space-1-5);
  }

  [part="chart"] {
    margin-block-start: var(--vu-space-1-5);
    min-inline-size: 0;
  }
  ${collapseWhenSlotMissing("chart", '[part="chart"]')}

  .visually-hidden {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }

  @media (forced-colors: active) {
    [part="change"] {
      border: var(--vu-border-width) solid CanvasText;
    }
  }
`;
