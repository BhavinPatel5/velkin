import { css } from "lit";
import { directionHost } from "../internals/styles/direction.css.js";
import { digitStyles } from "../internals/styles/rolling-digits.css.js";
import { linearFill } from "../progress/progress.style.js";

export const meterStyles = css`
  ${directionHost}
  ${digitStyles}

  :host {
    display: block;
    box-sizing: border-box;
    min-inline-size: 0;
    font-family: var(--vu-font-sans);
    color: var(--vu-color-foreground);
    --meter-track-size: var(--vu-space-2);
    --meter-radius: var(--vu-radius-sm);
    --meter-track-bg: var(--vu-color-default);
    --meter-font-size: var(--vu-font-size-sm);
    --progress-radius: var(--meter-radius);
  }

  :host([hidden]) {
    display: none !important;
  }

  :host([size="sm"]) {
    --meter-track-size: var(--vu-space-1);
    --meter-font-size: var(--vu-font-size-xs);
  }

  :host([size="lg"]) {
    --meter-track-size: var(--vu-space-3);
    --meter-radius: calc(var(--vu-radius) * 0.75);
    --meter-font-size: var(--vu-font-size-md);
  }

  [part="base"] {
    --meter-tone: var(--vu-color-accent);
    display: grid;
    gap: var(--vu-space-1-5);
    font-size: var(--meter-font-size);
    line-height: var(--vu-line-height-snug);
  }

  [part="base"].default {
    --meter-tone: var(--vu-color-default-text);
  }

  [part="base"].success {
    --meter-tone: var(--vu-color-success);
  }

  [part="base"].warning {
    --meter-tone: var(--vu-color-warning);
  }

  [part="base"].danger {
    --meter-tone: var(--vu-color-danger);
  }

  [part="header"] {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    gap: var(--vu-space-half) var(--vu-space-3);
  }

  [part="label"] {
    flex: 1 1 auto;
    min-inline-size: 0;
    overflow-wrap: anywhere;
    font-weight: var(--vu-font-weight-medium);
  }

  [part="value"] {
    display: inline-flex;
    align-items: baseline;
    gap: var(--vu-space-1);
    margin-inline-start: auto;
    font-weight: var(--vu-font-weight-medium);
    font-variant-numeric: tabular-nums;
  }

  /* "<1%" and "64 GB" keep their order inside a right-to-left page. */
  .figure {
    unicode-bidi: plaintext;
  }

  .status {
    flex: none;
    align-self: center;
    font-size: 1.15em;
  }

  .status.warning {
    color: var(--vu-color-warning-soft-foreground);
  }

  .status.critical {
    color: var(--vu-color-danger-soft-foreground);
  }

  [part="track"] {
    position: relative;
    display: flex;
    gap: 2px;
    block-size: var(--meter-track-size);
    border-radius: var(--meter-radius);
    background: var(--meter-track-bg);
    overflow: hidden;
  }

  /* The gaps show what is behind the meter, so neighbours stay apart whatever their colours. */
  [part="track"].stacked {
    background: none;
  }

  ${linearFill}

  [part="fill"] {
    background: var(--meter-fill, var(--meter-tone));
  }

  /* A tiny part still shows; the others share what is left. */
  [part="segment"] {
    flex: 1 1 0;
    min-inline-size: 4px;
    background: var(--meter-key);
  }

  .rest {
    flex: 1 1 0;
    background: var(--meter-track-bg);
  }

  .threshold {
    position: absolute;
    inset-block: 0;
    inline-size: 2px;
    margin-inline-start: -1px;
    background: var(--vu-color-surface);
    box-shadow: 0 0 0 0.5px var(--vu-color-muted);
  }

  [part="legend"] {
    display: flex;
    flex-wrap: wrap;
    gap: var(--vu-space-1) var(--vu-space-4);
    margin: var(--vu-space-2) 0 0;
    padding: 0;
    list-style: none;
    font-size: var(--meter-font-size);
    line-height: var(--vu-line-height-snug);
  }

  [part="legend-item"] {
    display: inline-flex;
    align-items: baseline;
    gap: var(--vu-space-1-5);
    min-inline-size: 0;
    overflow-wrap: anywhere;
    color: var(--vu-color-muted);
  }

  .key {
    flex: none;
    inline-size: 0.625em;
    block-size: 0.625em;
    border-radius: var(--vu-radius-full);
    background: var(--meter-key);
  }

  [part="legend-item"] .figure {
    color: var(--vu-color-foreground);
    font-weight: var(--vu-font-weight-medium);
    font-variant-numeric: tabular-nums;
  }

  @media (prefers-contrast: more) {
    [part="track"] {
      box-shadow: inset 0 0 0 1px var(--vu-color-border);
    }
  }

  @media (forced-colors: active) {
    /* Segment colours match their legend keys, so they stay; the outline keeps every part visible. */
    [part="track"] {
      forced-color-adjust: none;
      background: Canvas;
      outline: 1px solid CanvasText;
    }

    [part="fill"] {
      background: Highlight;
    }

    .rest {
      background: Canvas;
    }

    .threshold {
      background: CanvasText;
      box-shadow: none;
    }

    .key {
      forced-color-adjust: none;
      outline: 1px solid CanvasText;
    }
  }
`;
