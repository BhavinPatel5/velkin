import { css } from "lit";

export const kbdStyles = css`
  :host {
    display: inline-flex;
    vertical-align: baseline;
    --kbd-size: 1.25rem;
    --kbd-font: var(--vu-font-size-xs);
  }

  :host([size="sm"]) {
    --kbd-size: 1.0625rem;
    --kbd-font: var(--vu-font-size-2xs);
  }

  :host([hidden]) {
    display: none !important;
  }

  /* Keys keep their pressing order in right-to-left pages. */
  [part="base"] {
    /* Holds the hidden text, which would lengthen the page from inside a scroll box. */
    position: relative;
    display: inline-flex;
    direction: ltr;
    unicode-bidi: isolate;
    align-items: center;
    gap: 2px;
    font: inherit;
  }

  .then {
    inline-size: var(--vu-space-1);
  }

  /* A small raised cap: fill, hairline and a 1px bottom edge. */
  .key {
    display: inline-grid;
    place-items: center;
    min-inline-size: var(--kbd-size);
    block-size: var(--kbd-size);
    padding-inline: 3px;
    box-sizing: border-box;
    border-radius: var(--vu-radius-xs);
    background: var(--vu-color-surface);
    box-shadow:
      inset 0 0 0 var(--vu-border-width) var(--vu-color-border),
      0 1px 0 var(--vu-color-border);
    color: var(--vu-color-muted);
    font-family: var(--vu-font-sans);
    font-size: var(--kbd-font);
    font-weight: var(--vu-font-weight-medium);
    line-height: 1;
    font-variant-numeric: tabular-nums;
  }

  .key.text {
    padding-inline: 5px;
  }

  /* Symbol keys (⇧ ↵ ⌘) read small at text size; text presentation, never colour emoji. */
  .key:not(.text) {
    font-size: calc(var(--kbd-font) * 1.2);
    font-variant-emoji: text;
  }

  .plus {
    color: inherit;
    opacity: 0.7;
  }

  /* Plain: keys as text, for menu rows and tooltips. */
  :host([plain]) .key {
    min-inline-size: 0;
    padding: 0;
    background: none;
    box-shadow: none;
    color: inherit;
    font-size: inherit;
    letter-spacing: 0.02em;
  }

  :host([plain]) [part="base"] {
    gap: 1px;
  }

  .visually-hidden {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }

  @media (forced-colors: active) {
    .key {
      border: 1px solid CanvasText;
    }
  }
`;
