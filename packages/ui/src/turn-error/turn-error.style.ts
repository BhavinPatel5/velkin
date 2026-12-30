import { css } from "lit";
import { forcedColorsFocusRing } from "../internals/styles/forced-colors.css.js";

export const turnErrorStyles = css`
  :host {
    display: block;
    font-family: var(--vu-font-sans);
    font-size: var(--vu-font-size-sm);
    color: var(--vu-color-foreground);
  }

  :host([hidden]) {
    display: none !important;
  }

  [part="base"] {
    display: flex;
    align-items: flex-start;
    gap: var(--vu-space-2-5);
    padding: var(--vu-space-3);
    /* Soft fill, no stroke (as vu-alert); the transparent edge shows in forced colours. */
    border: var(--vu-border-width) solid transparent;
    border-radius: var(--vu-radius-xl);
    background: var(--vu-color-danger-soft);
  }

  :host([kind="rate-limit"]) [part="base"] {
    background: var(--vu-color-warning-soft);
  }

  .lead {
    flex: 0 0 auto;
    /* As tall as one line of the text beside it, so the icon is centred on the first line. */
    block-size: 1lh;
    color: var(--vu-color-danger-text);
    font-size: inherit;
    line-height: inherit;
  }

  .lead::part(icon) {
    inline-size: 1.1rem;
    block-size: 1.1rem;
  }

  :host([kind="rate-limit"]) .lead {
    color: var(--vu-color-warning-text);
  }

  .body,
  .message {
    display: grid;
    gap: var(--vu-space-1);
    min-inline-size: 0;
  }

  .title {
    font-weight: var(--vu-font-weight-semibold);
  }

  /* Secondary text is mixed from the foreground: plain muted is too faint on the tint. */
  .hint {
    margin: 0;
    color: color-mix(in oklab, var(--vu-color-foreground) 78%, transparent);
  }

  details {
    font-size: var(--vu-font-size-xs);
  }

  summary {
    display: flex;
    align-items: center;
    gap: var(--vu-space-1);
    inline-size: fit-content;
    color: color-mix(in oklab, var(--vu-color-foreground) 78%, transparent);
    cursor: pointer;
    list-style: none;
  }

  summary::-webkit-details-marker {
    display: none;
  }

  .chevron {
    transition: rotate var(--vu-duration-fast) var(--vu-ease-out-cubic);
  }

  details[open] .chevron {
    rotate: 90deg;
  }

  /* vu-icon already mirrors the chevron under RTL, so it turns the other way to point down. */
  :host(:dir(rtl)) details[open] .chevron {
    rotate: -90deg;
  }

  @media (prefers-reduced-motion: reduce) {
    .chevron {
      transition: none;
    }
  }

  summary:focus-visible {
    outline: none;
    border-radius: var(--vu-radius-xs);
    box-shadow: var(--vu-focus-ring);
  }

  ${forcedColorsFocusRing("summary:focus-visible")}

  [part="details"] {
    margin: var(--vu-space-1) 0 0;
    padding: var(--vu-space-2);
    overflow-x: auto;
    border-radius: var(--vu-radius-sm);
    background: var(--vu-color-fill-secondary);
    font-family: var(--vu-font-mono);
    white-space: pre-wrap;
    overflow-wrap: anywhere;
  }

  .actions {
    display: flex;
    flex-wrap: wrap;
    gap: var(--vu-space-1-5);
    margin-block-start: var(--vu-space-1);
  }

  /* A button without a fill starts with its text, level with the lines above. */
  .actions > vu-button[variant="ghost"]:first-child {
    margin-inline-start: calc(-1 * var(--vu-space-3));
  }
`;
