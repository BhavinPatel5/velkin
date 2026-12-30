import { css } from "lit";
import { forcedColorsFocusRing } from "../internals/styles/forced-colors.css.js";
import { codeSyntaxStyles } from "../internals/ai/code-highlight.js";

export const codeBlockStyles = [
  codeSyntaxStyles,
  css`
    :host {
      display: block;
      /* In a grid or a row, wide content scrolls or is cut inside; it must not widen the page. */
      min-inline-size: 0;
      box-sizing: border-box;
      font-family: var(--vu-font-sans);
      color: var(--vu-color-foreground);
      --cb-font-size: var(--vu-font-size-sm);
      --cb-line: 1.25rem;
      --cb-pad: var(--vu-space-3);
      --cb-max-block: 28rem;
    }

    :host([size="sm"]) {
      --cb-font-size: var(--vu-font-size-xs);
      --cb-line: 1.125rem;
      --cb-pad: var(--vu-space-2-5);
    }

    :host([size="lg"]) {
      --cb-font-size: var(--vu-font-size-md);
      --cb-line: 1.5rem;
      --cb-pad: var(--vu-space-3-5);
    }

    :host([hidden]) {
      display: none !important;
    }

    /* A soft grey block without an outline; the transparent edge is for forced colours. */
    [part="base"] {
      background: var(--vu-color-surface-secondary);
      border: var(--vu-border-width) solid transparent;
      border-radius: var(--vu-radius-xl);
      overflow: hidden;
    }

    :host([plain]) [part="base"] {
      display: flex;
      flex-direction: column;
      block-size: 100%;
      background: transparent;
      border: 0;
      border-radius: 0;
    }

    :host([plain]) [part="pre"] {
      flex: 1 1 auto;
      max-block-size: none;
    }

    [part="header"] {
      display: flex;
      align-items: center;
      gap: var(--vu-space-2);
      box-sizing: border-box;
      min-block-size: calc(var(--vu-space-1) * 10);
      /* The same room above, beside and below the buttons. */
      padding-block: var(--vu-space-1);
      padding-inline: var(--cb-pad) var(--vu-space-1);
      font-size: var(--vu-font-size-xs);
      color: var(--vu-color-muted);
    }

    [part="filename"] {
      display: inline-flex;
      align-items: center;
      gap: var(--vu-space-1-5);
      /* Shortens first; the actions only wrap once this much is left. */
      flex: 1 1 0;
      min-inline-size: 5rem;
      max-inline-size: max-content;
      color: var(--vu-color-foreground);
      font-weight: var(--vu-font-weight-medium);
    }

    [part="filename"] vu-icon {
      flex: 0 0 auto;
      color: var(--vu-color-muted);
    }

    /* Long paths keep their file name: truncate from the start. */
    .path {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      direction: rtl;
      text-align: left;
    }

    [part="language"] {
      flex: 0 0 auto;
      text-transform: uppercase;
    }

    [part="language"]:empty {
      display: none;
    }

    [part="actions"] {
      display: flex;
      /* In a narrow block the actions wrap instead of running off the edge. */
      flex: 0 1 auto;
      flex-wrap: wrap;
      align-items: center;
      justify-content: flex-end;
      gap: var(--vu-space-half);
      margin-inline-start: auto;
    }

    [part="actions"] vu-icon {
      color: var(--vu-color-muted);
    }

    /* Header actions read as small secondary labels; Apply keeps the accent. */
    .action-text {
      font-size: var(--vu-font-size-xs);
      font-weight: var(--vu-font-weight-medium);
      color: var(--vu-color-muted);
    }

    .action-text.strong {
      color: inherit;
      font-weight: var(--vu-font-weight-semibold);
    }

    [part="wrap"][pressed] .action-text {
      color: var(--vu-color-foreground);
    }

    [part="pre"] {
      margin: 0;
      max-block-size: var(--cb-max-block);
      overflow: auto;
      padding: var(--cb-pad);
      font-size: var(--cb-font-size);
      line-height: var(--cb-line);
      scrollbar-width: thin;
    }

    [part="pre"]:focus-visible {
      outline: none;
      box-shadow: var(--vu-focus-ring-inset);
    }

    ${forcedColorsFocusRing('[part="pre"]:focus-visible', "calc(-1 * var(--vu-border-width-emphasis))")}

    [part="code"] {
      display: block;
      inline-size: max-content;
      min-inline-size: 100%;
    }

    :host([wrap]) [part="code"] {
      inline-size: auto;
    }
  `,
];
