import { css } from "lit";
import { forcedColorsFocusRing } from "../internals/styles/forced-colors.css.js";
import { pressFeedback, pressFeedbackTokens } from "../internals/styles/press-feedback.css.js";

export const contextChipStyles = css`
  ${pressFeedbackTokens}
  :host {
    display: inline-flex;
    max-inline-size: 100%;
    vertical-align: middle;
    font-family: var(--vu-font-sans);
    --context-chip-height: var(--vu-control-height-compact-md);
    --context-chip-font: var(--vu-font-size-xs);
  }

  :host([size="sm"]) {
    --context-chip-height: var(--vu-control-height-compact-sm);
    --context-chip-font: var(--vu-font-size-2xs);
  }

  :host([size="lg"]) {
    --context-chip-height: var(--vu-control-height-compact-lg);
    --context-chip-font: var(--vu-font-size-sm);
  }

  :host([hidden]) {
    display: none !important;
  }

  /* A soft gray rounded tile (not a capsule): reads as an attached item, not a filter. */
  [part="base"] {
    display: inline-flex;
    align-items: center;
    gap: var(--vu-space-1);
    max-inline-size: 100%;
    block-size: var(--context-chip-height);
    padding-inline: var(--vu-space-2);
    border: var(--vu-border-width) solid transparent;
    border-radius: calc(var(--vu-radius) * 0.8);
    background: var(--vu-color-fill-secondary);
    color: var(--vu-color-foreground);
    font-size: var(--context-chip-font);
    line-height: 1.4;
    box-sizing: border-box;
  }

  :host([closable]) [part="base"] {
    padding-inline-end: var(--vu-space-half);
  }

  [part="icon"] {
    display: inline-grid;
    place-items: center;
    flex: 0 0 auto;
    color: var(--vu-color-muted);
    font-size: 1.15em;
  }

  :host([kind="url"]) [part="icon"] {
    color: var(--vu-color-accent-text);
  }

  .text {
    display: inline-flex;
    align-items: center;
    gap: var(--vu-space-1);
    min-inline-size: 0;
    color: inherit;
    text-decoration: none;
    border-radius: var(--vu-radius-xs);
  }

  a.text:focus-visible {
    outline: none;
    box-shadow: var(--vu-focus-ring);
  }

  ${forcedColorsFocusRing("a.text:focus-visible")}

  @media (hover: hover) {
    a.text:hover [part="label"] {
      text-decoration: underline;
      text-underline-offset: 2px;
    }
  }

  [part="label"] {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-weight: var(--vu-font-weight-medium);
    unicode-bidi: plaintext;
  }

  [part="detail"] {
    flex: 0 0 auto;
    color: var(--vu-color-muted);
    font-variant-numeric: tabular-nums;
  }

  [part="remove"] {
    position: relative;
    display: inline-grid;
    place-items: center;
    flex: 0 0 auto;
    inline-size: calc(var(--context-chip-height) - 6px);
    block-size: calc(var(--context-chip-height) - 6px);
    padding: 0;
    border: 0;
    border-radius: var(--vu-radius-full);
    background: transparent;
    color: var(--vu-color-muted);
    font-size: 0.95em;
    cursor: pointer;
  }

  /* 24px hit area around the small glyph. */
  [part="remove"]::before {
    content: "";
    position: absolute;
    inset: 50% auto auto 50%;
    inline-size: max(100%, var(--vu-target-min));
    block-size: max(100%, var(--vu-target-min));
    translate: -50% -50%;
  }

  @media (hover: hover) {
    [part="remove"]:hover {
      background: var(--vu-color-fill);
      color: var(--vu-color-foreground);
    }
  }

  [part="remove"]:focus-visible {
    outline: none;
    box-shadow: var(--vu-focus-ring);
  }

  ${forcedColorsFocusRing('[part="remove"]:focus-visible')}

  .visually-hidden {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }

  ${pressFeedback('[part="remove"]')}
`;
