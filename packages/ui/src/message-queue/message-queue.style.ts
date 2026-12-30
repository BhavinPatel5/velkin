import { css } from "lit";
import { forcedColorsFocusRing } from "../internals/styles/forced-colors.css.js";
import { targetHitBox } from "../internals/styles/icon-button.css.js";
import { pressFeedback, pressFeedbackTokens } from "../internals/styles/press-feedback.css.js";

export const messageQueueStyles = css`
  ${pressFeedbackTokens}
  :host {
    position: relative;
    display: block;
    /* Stands on the straight part of the composer's edge, between its round corners. */
    margin-inline: var(--vu-space-5);
    font-family: var(--vu-font-sans);
    font-size: var(--vu-font-size-xs);
    color: var(--vu-color-foreground);
  }

  :host([hidden]) {
    display: none !important;
  }

  [part="base"] {
    padding: var(--vu-space-1);
    border: var(--vu-border-width) solid var(--vu-color-border);
    border-block-end: 0;
    border-start-start-radius: var(--vu-radius-xl);
    border-start-end-radius: var(--vu-radius-xl);
    background: var(--vu-color-surface-secondary);
  }

  .head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--vu-space-2);
    padding: 0 var(--vu-space-1) 0 var(--vu-space-2);
    color: var(--vu-color-muted);
    font-size: var(--vu-font-size-2xs);
  }

  .pause {
    display: inline-grid;
    justify-items: end;
    padding: 2px var(--vu-space-1-5);
    border: 0;
    border-radius: var(--vu-radius-full);
    background: transparent;
    color: var(--vu-color-accent-text);
    font: inherit;
    cursor: pointer;
  }

  /* The other word takes its width too, so the button stays the same when it changes. */
  .pause::after {
    content: attr(data-other);
    block-size: 0;
    overflow: hidden;
    visibility: hidden;
  }

  .pause:focus-visible {
    outline: none;
    box-shadow: var(--vu-focus-ring);
  }

  ${forcedColorsFocusRing(".pause:focus-visible")}

  @media (hover: hover) {
    .pause:hover {
      background: var(--vu-color-fill-secondary);
    }
  }

  /* The header says "Paused"; the text itself stays readable. */
  :host([paused]) .lead {
    opacity: 0.6;
  }

  ol {
    display: grid;
    margin: 0;
    padding: 0;
    list-style: none;
  }

  [part="item"],
  .sent {
    display: flex;
    align-items: center;
    /* Grid item: may shrink below its text, so a long message ends in an ellipsis. */
    min-inline-size: 0;
    gap: var(--vu-space-2);
    min-block-size: calc(var(--vu-spacing) * 7);
    padding-inline: var(--vu-space-2) var(--vu-space-1);
    border-radius: var(--vu-radius-sm);
  }

  /* A copy of the message on its way out of the queue. */
  .sent {
    position: absolute;
    z-index: var(--vu-z-raised);
    box-sizing: border-box;
    background: var(--vu-color-surface-secondary);
    pointer-events: none;
  }

  @media (hover: hover) {
    [part="item"]:hover {
      background: var(--vu-color-fill-secondary);
    }
  }

  .lead {
    flex: 0 0 auto;
    color: var(--vu-color-muted);
  }

  .text {
    flex: 1 1 auto;
    min-inline-size: 0;
    overflow: hidden;
    color: var(--vu-color-muted);
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .tools {
    display: inline-flex;
    flex: 0 0 auto;
    gap: 1px;
    opacity: 0;
    transition: opacity var(--vu-duration-fast) var(--vu-ease-out-cubic);
  }

  [part="item"]:hover .tools,
  [part="item"]:focus-within .tools {
    opacity: 1;
  }

  @media (hover: none) {
    .tools {
      opacity: 1;
    }
  }

  .btn {
    position: relative;
    display: inline-grid;
    place-items: center;
    inline-size: 1.375rem;
    block-size: 1.375rem;
    padding: 0;
    border: 0;
    border-radius: var(--vu-radius-full);
    background: transparent;
    color: var(--vu-color-muted);
    cursor: pointer;
  }

  ${targetHitBox(".btn")}

  .btn:focus-visible,
  .edit:focus-visible {
    outline: none;
    box-shadow: var(--vu-focus-ring);
  }

  ${forcedColorsFocusRing(".btn:focus-visible, .edit:focus-visible")}

  @media (hover: hover) {
    .btn:hover {
      background: var(--vu-color-fill);
      color: var(--vu-color-foreground);
    }
  }

  .edit {
    flex: 1 1 auto;
    min-inline-size: 0;
    block-size: 1.5rem;
    padding-inline: var(--vu-space-1-5);
    border: var(--vu-border-width) solid var(--vu-color-accent);
    border-radius: var(--vu-radius-sm);
    background: var(--vu-color-background);
    color: inherit;
    font: inherit;
  }

  ${pressFeedback(".pause, .btn")}
`;
