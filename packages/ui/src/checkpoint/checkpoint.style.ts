import { css } from "lit";
import { forcedColorsFocusRing } from "../internals/styles/forced-colors.css.js";
import { drawnMarkStyles } from "../internals/styles/drawn-mark.css.js";
import { pressFeedback, pressFeedbackTokens } from "../internals/styles/press-feedback.css.js";

export const checkpointStyles = css`
  ${pressFeedbackTokens}
  ${drawnMarkStyles}

  :host {
    display: block;
    font-family: var(--vu-font-sans);
    font-size: var(--vu-font-size-xs);
    color: var(--vu-color-muted);
  }

  :host([hidden]) {
    display: none !important;
  }

  [part="base"] {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: center;
    gap: var(--vu-space-2);
    min-block-size: calc(var(--vu-spacing) * 7);
  }

  .rule {
    flex: 1 1 0;
    min-inline-size: var(--vu-space-4);
    block-size: var(--vu-border-width);
    background: var(--vu-color-separator);
  }

  [part="marker"] {
    display: inline-flex;
    flex: 0 1 auto;
    white-space: nowrap;
    overflow: hidden;
    align-items: center;
    gap: var(--vu-space-1-5);
    min-inline-size: 0;
  }

  [part="marker"] vu-icon {
    font-size: 0.875rem;
  }

  .name {
    color: var(--vu-color-foreground);
    font-weight: var(--vu-font-weight-medium);
  }

  .meta::before {
    content: "·";
    margin-inline-end: var(--vu-space-1-5);
  }

  [part="restore"] {
    padding: var(--vu-space-half) var(--vu-space-1-5);
    border: 0;
    border-radius: var(--vu-radius-full);
    background: transparent;
    color: var(--vu-color-accent-text);
    font: inherit;
    cursor: pointer;
  }

  [part="restore"]:focus-visible {
    outline: none;
    box-shadow: var(--vu-focus-ring);
  }

  ${forcedColorsFocusRing('[part="restore"]:focus-visible')}

  @media (hover: hover) {
    [part="restore"]:hover {
      background: var(--vu-color-fill-secondary);
    }
  }

  /* The question takes its own centred row under the line. */
  [part="confirm"] {
    order: 1;
    flex: 1 0 100%;
    justify-content: center;
    display: inline-flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--vu-space-1);
  }

  .question {
    margin-inline-end: var(--vu-space-1);
    color: var(--vu-color-foreground);
  }

  .done {
    display: inline-flex;
    align-items: center;
    gap: var(--vu-space-1);
    color: var(--vu-color-success-text);
  }

  .done .drawn-mark[data-drawn] path {
    transition-delay: var(--tick-delay, var(--vu-duration-instant));
  }

  /* Undone: the notice takes its own centred row under the line, like the confirmation. */
  .undone {
    order: 1;
    flex: 1 0 100%;
    display: inline-flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: center;
    gap: var(--vu-space-1);
  }

  ${pressFeedback('[part="restore"]')}
`;
