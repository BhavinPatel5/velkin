import { css } from "lit";

export const kbdStyles = css`
  :host {
    display: inline-flex;
    vertical-align: baseline;
    --kbd-size: 1.5rem;
    --kbd-font: var(--vu-font-size-sm);
  }

  :host([size="sm"]) {
    --kbd-size: 1.25rem;
    --kbd-font: var(--vu-font-size-xs);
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
    gap: var(--vu-space-1);
    box-sizing: border-box;
    min-inline-size: var(--kbd-size);
    block-size: var(--kbd-size);
    padding-inline: var(--vu-space-2);
    justify-content: center;
    border-radius: var(--vu-radius-md);
    background: var(--vu-color-default);
    font: inherit;
  }

  .then {
    inline-size: var(--vu-space-1);
  }

  .key {
    display: inline-grid;
    place-items: center;
    color: var(--vu-color-muted);
    font-family: var(--vu-font-sans);
    font-size: var(--kbd-font);
    font-weight: var(--vu-font-weight-medium);
    line-height: 1;
    font-variant-numeric: tabular-nums;
  }

  /* Symbol keys (⇧ ↵ ⌘) read small at text size; text presentation, never colour emoji. */
  .key:not(.text) {
    font-size: calc(var(--kbd-font) * 1.2);
    font-variant-emoji: text;
  }

  .key[data-held] {
    color: var(--vu-color-foreground);
  }
  /* A held cap dips and darkens. */
  :host(:not([plain])) .key {
    transition: translate var(--vu-duration-press) var(--vu-ease-out-cubic);
  }
  :host(:not([plain])) .key[data-held] {
    translate: 0 1px;
  }

  .plus {
    color: inherit;
    opacity: 0.7;
  }

  /* Plain: keys as text, for menu rows and tooltips. */
  :host([plain]) .key {
    color: inherit;
    font-size: inherit;
    letter-spacing: 0.02em;
  }

  :host([plain]) [part="base"] {
    min-inline-size: 0;
    block-size: auto;
    padding: 0;
    background: none;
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

  @media (prefers-reduced-motion: reduce) {
    :host(:not([plain])) .key {
      transition: none;
    }
    :host(:not([plain])) .key[data-held] {
      translate: none;
    }
  }

  @media (forced-colors: active) {
    .key {
      border: 1px solid CanvasText;
    }
    .key[data-held] {
      border-color: Highlight;
    }
  }
`;
