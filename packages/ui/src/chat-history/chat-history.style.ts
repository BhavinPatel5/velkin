import { css } from "lit";
import { forcedColorsFocusRing } from "../internals/styles/forced-colors.css.js";
import { targetHitBox } from "../internals/styles/icon-button.css.js";
import { pressFeedback, pressFeedbackTokens } from "../internals/styles/press-feedback.css.js";

export const chatHistoryStyles = css`
  ${pressFeedbackTokens}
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
    position: relative;
    isolation: isolate;
    display: grid;
    /* A long title is cut; it must not widen the list. */
    grid-template-columns: minmax(0, 1fr);
    gap: var(--vu-space-1);
    padding: var(--vu-space-2);
  }

  .toolbar {
    display: flex;
    align-items: center;
    gap: var(--vu-space-1);
    margin-block-end: var(--vu-space-1);
  }

  .search-field {
    display: flex;
    flex: 1 1 auto;
    align-items: center;
    gap: var(--vu-space-1-5);
    min-inline-size: 0;
    block-size: calc(var(--vu-spacing) * 7);
    padding-inline: var(--vu-space-2);
    border-radius: calc(var(--vu-radius) * 0.8);
    background: var(--vu-color-fill-secondary);
    color: var(--vu-color-muted);
  }

  .search-field:focus-within {
    box-shadow: var(--vu-focus-ring);
  }

  ${forcedColorsFocusRing(".search-field:focus-within")}

  [part="search"] {
    flex: 1 1 auto;
    min-inline-size: 0;
    border: 0;
    background: transparent;
    color: var(--vu-color-foreground);
    font: inherit;
  }

  [part="search"]:focus-visible {
    outline: none;
  }

  [part="search"]::-webkit-search-cancel-button {
    display: none;
  }

  [part="group"] {
    margin: var(--vu-space-2) var(--vu-space-2) var(--vu-space-1);
    color: var(--vu-color-muted);
    font-size: var(--vu-font-size-xs);
    font-weight: var(--vu-font-weight-semibold);
  }

  ul {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 1px;
    margin: 0;
    padding: 0;
    list-style: none;
  }

  [part="item"] {
    display: flex;
    align-items: center;
    min-block-size: calc(var(--vu-spacing) * 8);
    border-radius: calc(var(--vu-radius) * 0.8);
  }

  [part="item"].current {
    background: var(--vu-color-fill-secondary);
  }

  /* The highlight on its way to the pressed chat; the row leaves its own out meanwhile. */
  .mark {
    z-index: -1;
    border-radius: calc(var(--vu-radius) * 0.8);
    background: var(--vu-color-fill-secondary);
  }

  [data-gliding] [part="item"].current {
    background: transparent;
  }

  @media (hover: hover) {
    [part="item"]:not(.confirm, .current):hover {
      background: var(--vu-color-fill-secondary);
    }
  }

  .open {
    display: flex;
    flex: 1 1 auto;
    align-self: stretch;
    align-items: center;
    min-inline-size: 0;
    padding: 0 var(--vu-space-2);
    border: 0;
    border-radius: inherit;
    background: transparent;
    color: inherit;
    font: inherit;
    text-align: start;
    cursor: pointer;
  }

  .title {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .delete {
    position: relative;
    display: inline-grid;
    flex: 0 0 auto;
    place-items: center;
    inline-size: 1.375rem;
    block-size: 1.375rem;
    margin-inline-end: var(--vu-space-1);
    padding: 0;
    border: 0;
    border-radius: var(--vu-radius-full);
    background: transparent;
    color: var(--vu-color-muted);
    cursor: pointer;
    opacity: 0;
  }

  ${targetHitBox(".delete")}

  [part="item"]:hover .delete,
  [part="item"]:focus-within .delete {
    opacity: 1;
  }

  @media (hover: none) {
    .delete {
      opacity: 1;
    }
  }

  .delete:hover {
    color: var(--vu-color-danger-text);
  }

  .open:focus-visible,
  .delete:focus-visible {
    outline: none;
    box-shadow: var(--vu-focus-ring);
  }

  ${forcedColorsFocusRing(".open:focus-visible, .delete:focus-visible")}

  .confirm {
    flex-wrap: wrap;
    gap: var(--vu-space-1);
    padding: var(--vu-space-1) var(--vu-space-2);
    background: color-mix(in oklab, var(--vu-color-danger) 8%, transparent);
  }

  .question {
    flex: 1 1 100%;
    font-size: var(--vu-font-size-xs);
  }

  .empty {
    margin: var(--vu-space-3) var(--vu-space-2);
    color: var(--vu-color-muted);
  }

  ${pressFeedback(".delete")}
`;
