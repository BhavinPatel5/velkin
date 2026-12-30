import { css } from "lit";
import { forcedColorsIndicator } from "../internals/styles/forced-colors.css.js";
import { forcedColorsFocusRing } from "../internals/styles/forced-colors.css.js";
import { drawnMarkStyles } from "../internals/styles/drawn-mark.css.js";

export const chatQuestionStyles = css`
  ${drawnMarkStyles}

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
    position: relative;
    display: grid;
    gap: var(--vu-space-3);
    padding: var(--vu-space-3);
    border: var(--vu-border-width) solid var(--vu-color-border);
    border-radius: var(--vu-radius-xl);
    background: var(--vu-color-surface);
    /* A question on its way in stays inside the card. */
    overflow-x: clip;
  }

  .body {
    display: grid;
    gap: var(--vu-space-3);
    min-inline-size: 0;
  }

  /* A long name without a break would run out of the card. */
  .body,
  .summaries {
    overflow-wrap: anywhere;
  }

  /* The next question comes from the end of the line, an earlier one from its start. */
  .body.moved {
    --question-from: calc(var(--vu-space-1) * (1 + 3 * var(--vu-motion-amount, 0)));
    animation: question-in var(--vu-duration-normal) var(--vu-ease-out-fluid);
  }

  .body.back,
  :host(:dir(rtl)) .body.moved {
    --question-from: calc(var(--vu-space-1) * (-1 - 3 * var(--vu-motion-amount, 0)));
  }

  :host(:dir(rtl)) .body.back {
    --question-from: calc(var(--vu-space-1) * (1 + 3 * var(--vu-motion-amount, 0)));
  }

  @keyframes question-in {
    from {
      opacity: 0;
      transform: translateX(var(--question-from));
    }
  }

  .close {
    position: absolute;
    inset-block-start: var(--vu-space-1-5);
    inset-inline-end: var(--vu-space-1-5);
    z-index: 1;
  }

  /* The question wraps before the dismiss button. */
  :host([closable]) .head {
    padding-inline-end: calc(var(--vu-spacing) * 7);
  }

  .head,
  .done {
    display: flex;
    align-items: flex-start;
    gap: var(--vu-space-2);
  }

  .lead {
    flex: 0 0 auto;
    /* As tall as one line of the text beside it, so the icon is centred on the first line. */
    block-size: 1lh;
    color: var(--vu-color-accent-text);
    font-size: inherit;
    line-height: inherit;
  }

  .lead::part(icon) {
    inline-size: 1.1rem;
    block-size: 1.1rem;
  }

  [part="question"] {
    font-weight: var(--vu-font-weight-semibold);
  }

  .detail {
    margin-block-start: var(--vu-space-half);
    color: var(--vu-color-muted);
    font-size: var(--vu-font-size-xs);
  }

  /* Rows reach a little past the text, so the highlight has room around the label. */
  .options {
    display: grid;
    margin-inline: calc(var(--vu-space-2) * -1);
  }

  [part="option"] {
    position: relative;
    display: flex;
    align-items: flex-start;
    gap: var(--vu-space-2);
    padding: var(--vu-space-1-5) var(--vu-space-2);
    border-radius: var(--vu-radius-md);
    cursor: pointer;
    transition: background-color var(--vu-duration-fast) var(--vu-ease-out-cubic);
  }

  @media (hover: hover) {
    [part="option"]:hover {
      background: var(--vu-color-fill-secondary);
    }
  }

  [part="option"] input {
    position: absolute;
    inset: 0;
    margin: 0;
    opacity: 0;
    cursor: pointer;
  }

  [part="option"]:has(input:focus-visible) .box {
    box-shadow: var(--vu-focus-ring);
  }

  ${forcedColorsFocusRing('[part="option"]:has(input:focus-visible) .box')}

  .box {
    display: inline-grid;
    flex: 0 0 auto;
    place-items: center;
    box-sizing: border-box;
    inline-size: 1rem;
    block-size: 1rem;
    /* Centred on the label's first line. */
    margin-block-start: calc((1lh - 1rem) / 2);
    border: 1.5px solid var(--vu-color-control-border);
    border-radius: var(--vu-radius-full);
    color: var(--vu-color-accent-foreground);
    transition:
      background-color var(--vu-duration-fast) var(--vu-ease-out-cubic),
      border-color var(--vu-duration-fast) var(--vu-ease-out-cubic);
  }

  .box .drawn-mark {
    font-size: 0.75rem;
    stroke-width: 3.5;
  }

  .instant .box,
  .instant .box .drawn-mark path {
    transition: none;
  }

  .options.multiple .box {
    border-radius: var(--vu-radius-sm);
  }

  .checked .box {
    border-color: var(--vu-color-accent);
    background: var(--vu-color-accent);
  }

  .text {
    display: grid;
    flex: 1 1 auto;
    gap: 2px;
    min-inline-size: 0;
  }

  .description {
    color: var(--vu-color-muted);
    font-size: var(--vu-font-size-xs);
  }

  /* As tall as one line of the label. */
  .key {
    display: grid;
    flex: 0 0 auto;
    place-items: center;
    block-size: 1lh;
  }

  .key span {
    min-inline-size: 1.25rem;
    padding: 1px var(--vu-space-1);
    border-radius: var(--vu-radius-xs);
    background: var(--vu-color-fill-secondary);
    color: var(--vu-color-muted);
    font-size: var(--vu-font-size-2xs);
    text-align: center;
  }

  [part="other"] {
    margin: var(--vu-space-1) var(--vu-space-2) 0;
    block-size: calc(var(--vu-spacing) * 8);
    padding-inline: var(--vu-space-2-5);
    border: var(--vu-border-width) solid var(--vu-color-field-border);
    border-radius: calc(var(--vu-radius) * 0.8);
    background: var(--vu-color-field);
    color: inherit;
    font: inherit;
  }

  [part="other"]:focus-visible {
    outline: none;
    border-color: var(--vu-color-field-border-focus);
    box-shadow: var(--vu-focus-ring);
  }

  ${forcedColorsFocusRing('[part="other"]:focus-visible')}

  .footer {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--vu-space-2);
  }

  [part="actions"] {
    display: flex;
    justify-content: flex-end;
    gap: var(--vu-space-1-5);
    margin-inline-start: auto;
  }

  [part="progress"] {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--vu-space-1) var(--vu-space-2);
    min-inline-size: 0;
  }

  .dots {
    display: flex;
    flex-wrap: wrap;
    /* The bar of the first question lines up with the question icon, not with its hit box. */
    margin-inline-start: calc((var(--vu-space-5) - var(--vu-target-min)) / 2);
  }

  /* A 24px target around a small dot. */
  [part="step"] {
    display: grid;
    place-items: center;
    inline-size: var(--vu-target-min);
    block-size: var(--vu-target-min);
    margin: 0;
    padding: 0;
    border: 0;
    border-radius: var(--vu-radius-full);
    background: none;
    cursor: pointer;
  }

  /* Hollow: no answer yet. Filled: answered. Larger, in the accent: shown now. */
  [part="step"]::before {
    content: "";
    box-sizing: border-box;
    inline-size: var(--vu-space-1-5);
    block-size: var(--vu-space-1-5);
    border-radius: var(--vu-radius-full);
    background: var(--vu-color-default);
    transition:
      background-color var(--vu-duration-fast) var(--vu-ease-out-cubic),
      scale var(--vu-duration-fast) var(--vu-ease-out-cubic);
  }

  [part="step"].answered::before {
    background: color-mix(in oklab, var(--vu-color-muted) 45%, transparent);
  }

  @media (hover: hover) {
    [part="step"]:hover::before {
      background: color-mix(in oklab, var(--vu-color-muted) 45%, transparent);
    }

    [part="step"].answered:hover::before {
      background: var(--vu-color-muted);
    }
  }

  /* The question on screen is a short bar among the dots. */
  [part="step"][aria-current="step"]::before {
    inline-size: var(--vu-space-5);
    background: var(--vu-color-muted);
  }

  [part="step"]:active::before {
    scale: 0.96;
  }

  [part="step"]:focus-visible {
    outline: none;
    box-shadow: var(--vu-focus-ring);
  }

  ${forcedColorsIndicator('[part="step"].answered::before', "CanvasText")}
  ${forcedColorsIndicator('[part="step"].answered[aria-current="step"]::before')}

  @media (forced-colors: active) {
    [part="step"]::before {
      border: 1px solid CanvasText;
    }

    [part="step"][aria-current="step"]::before {
      border-color: Highlight;
    }

    [part="step"]:focus-visible {
      outline: 2px solid Highlight;
    }
  }

  .count {
    color: var(--vu-color-muted);
    font-size: var(--vu-font-size-xs);
    font-variant-numeric: tabular-nums;
  }

  .count + .count::before {
    content: "·";
    margin-inline-end: var(--vu-space-2);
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
    .body.moved {
      animation: none;
    }

    .box {
      transition-duration: var(--vu-duration-instant);
    }

    [part="step"]::before {
      transition-duration: var(--vu-duration-instant);
    }

    [part="step"]:active::before {
      scale: none;
    }
  }

  .done {
    padding-block: var(--vu-space-2);
  }

  .done:focus-visible {
    outline: none;
    box-shadow: var(--vu-focus-ring);
  }

  ${forcedColorsFocusRing(".done:focus-visible")}

  .summaries {
    display: grid;
    gap: var(--vu-space-2);
    min-inline-size: 0;
  }

  .summary {
    display: grid;
    gap: 2px;
  }

  .summary [part="question"] {
    color: var(--vu-color-muted);
    font-weight: var(--vu-font-weight-normal);
  }

  .answer {
    font-weight: var(--vu-font-weight-medium);
  }

  .answer.skipped {
    color: var(--vu-color-muted);
    font-style: italic;
  }
`;
