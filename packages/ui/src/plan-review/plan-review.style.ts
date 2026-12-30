import { css } from "lit";
import { forcedColorsFocusRing } from "../internals/styles/forced-colors.css.js";
import { drawnMarkStyles } from "../internals/styles/drawn-mark.css.js";
import { uncover, uncoverTokens } from "../internals/styles/uncover.css.js";

export const planReviewStyles = css`
  ${drawnMarkStyles}
  ${uncoverTokens}
  ${uncover(".fold")}

  :host {
    display: block;
    /* In a grid or a row, wide content scrolls or is cut inside; it must not widen the page. */
    min-inline-size: 0;
    font-family: var(--vu-font-sans);
    font-size: var(--vu-font-size-sm);
    /* Not the looser lines of the message around it. */
    line-height: 1.25;
    color: var(--vu-color-foreground);
  }

  :host([hidden]) {
    display: none !important;
  }

  [part="base"] {
    display: grid;
    gap: var(--vu-space-2);
    padding: var(--vu-space-3);
    border: var(--vu-border-width) solid var(--vu-color-border);
    border-radius: var(--vu-radius-xl);
    background: var(--vu-color-surface);
  }

  [part="header"] {
    display: flex;
    align-items: center;
    gap: var(--vu-space-2);
  }

  /* The gap above the buttons folds away with them. */
  .fold {
    --presence-exit: var(--vu-duration-normal);
    margin-block-start: calc(-1 * var(--vu-space-2));
  }

  .fold > div {
    /* Room for the focus ring of a button at the edge. */
    overflow: clip;
    overflow-clip-margin: var(--vu-space-1);
  }

  .fold > div > * {
    margin-block-start: var(--vu-space-2);
  }

  .lead {
    color: var(--vu-color-accent-text);
    font-size: 1.05rem;
  }

  .heading {
    font-weight: var(--vu-font-weight-semibold);
  }

  .count {
    color: var(--vu-color-muted);
    font-size: var(--vu-font-size-xs);
  }

  .chip {
    display: inline-flex;
    align-items: center;
    gap: var(--vu-space-1);
    margin-inline-start: auto;
    padding: 1px var(--vu-space-2);
    border-radius: var(--vu-radius-full);
    background: var(--vu-color-fill-secondary);
    color: var(--vu-color-muted);
    font-size: var(--vu-font-size-xs);
    font-weight: var(--vu-font-weight-medium);
  }

  .chip.ok {
    color: var(--vu-color-success-text);
  }

  .steps {
    display: grid;
    margin: 0;
    padding: 0;
    list-style: none;
  }

  [part="step"] {
    display: flex;
    align-items: flex-start;
    gap: var(--vu-space-2-5);
    padding-block: var(--vu-space-1-5);
  }

  [part="step"] + [part="step"] {
    border-block-start: var(--vu-border-width) solid var(--vu-color-separator);
  }

  [part="step"].editing {
    align-items: center;
    padding-block: var(--vu-space-1);
  }

  .editing .num {
    margin-block-start: 0;
  }

  .num {
    display: inline-grid;
    flex: 0 0 auto;
    place-items: center;
    inline-size: 1.25rem;
    block-size: 1.25rem;
    /* Centred on the first line of the step. */
    margin-block-start: calc((var(--vu-font-size-sm) * 1.25 - 1.25rem) / 2);
    border-radius: var(--vu-radius-full);
    background: var(--vu-color-fill-secondary);
    color: var(--vu-color-muted);
    font-size: var(--vu-font-size-2xs);
    font-variant-numeric: tabular-nums;
  }

  .step-text {
    display: grid;
    gap: 2px;
    min-inline-size: 0;
  }

  .detail {
    color: var(--vu-color-muted);
    font-size: var(--vu-font-size-xs);
  }

  .step-input,
  [part="feedback"] {
    flex: 1 1 auto;
    min-inline-size: 0;
    padding: var(--vu-space-1) var(--vu-space-2);
    border: var(--vu-border-width) solid var(--vu-color-border);
    border-radius: var(--vu-radius-sm);
    background: var(--vu-color-background);
    color: inherit;
    font: inherit;
  }

  [part="feedback"] {
    inline-size: 100%;
    box-sizing: border-box;
    resize: vertical;
  }

  .step-input:focus-visible,
  [part="feedback"]:focus-visible {
    outline: none;
    border-color: var(--vu-color-accent);
    box-shadow: var(--vu-focus-ring);
  }

  ${forcedColorsFocusRing('.step-input:focus-visible, [part="feedback"]:focus-visible')}

  .icon-btn,
  .add {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: var(--vu-space-1);
    padding: 0;
    border: 0;
    border-radius: var(--vu-radius-sm);
    background: transparent;
    color: var(--vu-color-muted);
    font: inherit;
    cursor: pointer;
  }

  .icon-btn {
    flex: 0 0 auto;
    inline-size: 1.75rem;
    block-size: 1.75rem;
  }

  .icon-btn:disabled {
    opacity: 0.35;
    cursor: default;
  }

  .add {
    justify-self: start;
    padding: var(--vu-space-1) var(--vu-space-1-5);
    color: var(--vu-color-accent-text);
    font-size: var(--vu-font-size-xs);
    font-weight: var(--vu-font-weight-medium);
  }

  .icon-btn:focus-visible,
  .add:focus-visible {
    outline: none;
    box-shadow: var(--vu-focus-ring);
  }

  ${forcedColorsFocusRing(".icon-btn:focus-visible, .add:focus-visible")}

  @media (hover: hover) {
    .icon-btn:not(:disabled):hover,
    .add:hover {
      background: var(--vu-color-fill-secondary);
      color: var(--vu-color-foreground);
    }

    .remove:hover {
      color: var(--vu-color-danger-text);
    }
  }

  [part="actions"] {
    display: flex;
    flex-wrap: wrap;
    justify-content: flex-end;
    gap: var(--vu-space-1-5);
    padding-block-start: var(--vu-space-1);
  }

  .lead-action {
    margin-inline-end: auto;
  }

  .feedback-row {
    display: grid;
    gap: var(--vu-space-1-5);
  }
`;
