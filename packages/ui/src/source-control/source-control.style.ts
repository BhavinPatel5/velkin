import { css } from "lit";
import { forcedColorsFocusRing } from "../internals/styles/forced-colors.css.js";
import { targetHitBox } from "../internals/styles/icon-button.css.js";

export const sourceControlStyles = css`
  :host {
    display: block;
    font-family: var(--vu-font-sans);
    font-size: var(--vu-font-size-xs);
    color: var(--vu-color-foreground);
  }

  :host([hidden]) {
    display: none !important;
  }

  [part="base"] {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: var(--vu-space-2);
    padding: var(--vu-space-2);
  }

  .branch-row {
    display: flex;
    align-items: center;
    gap: var(--vu-space-1);
  }

  .branch {
    flex: 1 1 auto;
    padding: var(--vu-space-1);
    border-radius: calc(var(--vu-radius) * 0.8);
    font-weight: var(--vu-font-weight-medium);
  }

  .sync {
    flex: 0 0 auto;
    gap: var(--vu-space-1);
    padding: var(--vu-space-1);
    border-radius: calc(var(--vu-radius) * 0.8);
    color: var(--vu-color-muted);
    font-variant-numeric: tabular-nums;
  }

  @media (hover: hover) {
    .branch:hover,
    .sync:hover,
    .section-head:hover,
    [part="file"]:hover {
      background: var(--vu-color-fill-secondary);
    }
  }

  .message-box {
    position: relative;
  }

  [part="message"] {
    display: block;
    inline-size: 100%;
    box-sizing: border-box;
    min-block-size: 4.5rem;
    padding: var(--vu-space-2) calc(var(--vu-space-2) + 1.5rem) var(--vu-space-2) var(--vu-space-2);
    border: var(--vu-border-width) solid var(--vu-color-field-border);
    border-radius: calc(var(--vu-radius) * 0.8);
    background: var(--vu-color-field);
    color: inherit;
    font: inherit;
    resize: vertical;
  }

  [part="message"]:focus-visible {
    outline: none;
    border-color: var(--vu-color-field-border-focus);
    box-shadow: var(--vu-focus-ring);
  }

  ${forcedColorsFocusRing('[part="message"]:focus-visible')}

  .writing {
    position: absolute;
    inset-block-start: var(--vu-space-2);
    inset-inline-start: calc(var(--vu-space-2) + var(--vu-border-width));
    pointer-events: none;
  }

  .generate {
    position: absolute;
    inset-block-start: var(--vu-space-1);
    inset-inline-end: var(--vu-space-1);
    color: var(--vu-color-accent-text);
  }

  ${targetHitBox(".generate")}

  .generate:disabled {
    opacity: 0.4;
    cursor: default;
  }

  [part="section"] {
    display: grid;
  }

  .section-head,
  [part="file"] {
    display: flex;
    align-items: center;
    gap: var(--vu-space-1);
    min-block-size: calc(var(--vu-spacing) * 6.5);
    padding-inline: var(--vu-space-1);
    border-radius: calc(var(--vu-radius) * 0.8);
  }

  /* Sidebar section heading: title case, semibold, secondary. */
  .section-title {
    font-size: var(--vu-font-size-xs);
    font-weight: var(--vu-font-weight-semibold);
    color: var(--vu-color-muted);
  }

  .chevron {
    flex: 0 0 auto;
    color: var(--vu-color-muted);
    font-size: 0.75rem;
    transition: transform var(--vu-duration-fast) var(--vu-ease-out-cubic);
  }

  .chevron.open {
    transform: rotate(90deg);
  }

  :host(:dir(rtl)) .chevron:not(.open) {
    transform: scaleX(-1);
  }

  .count {
    min-inline-size: 1.125rem;
    padding-inline: var(--vu-space-1);
    border-radius: var(--vu-radius-full);
    background: var(--vu-color-fill-secondary);
    color: var(--vu-color-muted);
    font-size: var(--vu-font-size-2xs);
    text-align: center;
  }

  .files {
    margin: 0;
    padding: 0;
    list-style: none;
  }

  [part="file"] {
    position: relative;
    padding-inline-start: calc(var(--vu-space-1) + 0.75rem);
  }

  [part="file"] .icon-btn,
  .section-head .icon-btn {
    opacity: 0;
  }

  [part="file"]:hover .icon-btn,
  [part="file"]:focus-within .icon-btn,
  .section-head:hover .icon-btn,
  .section-head:focus-within .icon-btn {
    opacity: 1;
  }

  @media (hover: none) {
    [part="file"] .icon-btn,
    .section-head .icon-btn {
      opacity: 1;
    }
  }

  .name {
    flex: 0 1 auto;
  }

  .name.deleted {
    text-decoration: line-through;
  }

  .dir {
    flex: 1 1 auto;
  }

  .lines {
    flex: 0 0 auto;
    margin-inline-start: auto;
    font-size: var(--vu-font-size-2xs);
    font-variant-numeric: tabular-nums;
  }

  .add {
    color: var(--vu-color-success-text);
  }

  /* On the hover fill the plain success text falls below 4.5:1. */
  [part="file"]:hover .add {
    color: color-mix(in oklab, var(--vu-color-success-text) 80%, var(--vu-color-foreground));
  }

  .del {
    color: var(--vu-color-danger-text);
  }

  .empty {
    margin: 0;
  }

  .visually-hidden {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }

  /* Signed counts ("+5", "−4") keep the sign in front in right-to-left layouts. */
  .add,
  .del {
    unicode-bidi: isolate;
    direction: ltr;
  }
`;
