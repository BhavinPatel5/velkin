import { css } from "lit";

export const agentSessionsStyles = css`
  :host {
    display: block;
    font-family: var(--vu-font-sans);
    font-size: var(--vu-font-size-xs);
    color: var(--vu-color-foreground);
    --step-mark-size: 0.875rem;
  }

  :host([hidden]) {
    display: none !important;
  }

  [part="base"] {
    display: grid;
    gap: 1px;
    margin: 0;
    padding: var(--vu-space-1);
    list-style: none;
  }

  [part="session"] {
    display: flex;
    align-items: center;
    gap: var(--vu-space-1);
    padding: var(--vu-space-1-5) var(--vu-space-1) var(--vu-space-1-5) var(--vu-space-2);
    border-radius: var(--vu-radius-md);
  }

  @media (hover: hover) {
    [part="session"]:hover {
      background: var(--vu-color-fill-secondary);
    }
  }

  [part="session"].current {
    background: var(--vu-color-fill-secondary);
  }

  .row-btn {
    align-items: flex-start;
    gap: var(--vu-space-2);
  }

  .run-mark {
    display: inline-flex;
    align-items: center;
    /* One line of the title, so the mark is centred on it. */
    block-size: 1lh;
  }

  .body {
    display: grid;
    flex: 1 1 auto;
    gap: 2px;
    min-inline-size: 0;
  }

  .title {
    font-weight: var(--vu-font-weight-medium);
  }

  .meta {
    display: flex;
    gap: var(--vu-space-2);
    min-inline-size: 0;
    font-size: var(--vu-font-size-2xs);
  }

  /* A branch name such as "fee*" reads in its own direction. */
  .meta .ellipsis {
    unicode-bidi: plaintext;
  }

  /* "+42 −7" keeps its order and its signs in front in right-to-left pages. */
  .lines {
    flex: 0 0 auto;
    direction: ltr;
    unicode-bidi: isolate;
    font-variant-numeric: tabular-nums;
  }

  .add {
    color: var(--vu-color-success-text);
  }

  .del {
    color: var(--vu-color-danger-text);
  }

  /* On the fill of a selected or hovered row the plain text colours fall below 4.5:1. */
  [part="session"]:is(.current, :hover) .add {
    color: color-mix(in oklab, var(--vu-color-success-text) 80%, var(--vu-color-foreground));
  }

  /* Level with the stop button, which is centred on the row. */
  .elapsed {
    flex: 0 0 auto;
    align-self: center;
    font-size: var(--vu-font-size-2xs);
    font-variant-numeric: tabular-nums;
  }

  [data-status="waiting"] .title {
    color: var(--vu-color-warning-text);
  }

  .stop {
    font-size: 0.625rem;
  }

  .empty {
    margin: 0;
    padding: var(--vu-space-3);
  }

  .visually-hidden {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
`;
