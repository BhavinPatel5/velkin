import { css } from "lit";
import { forcedColorsFocusRing } from "../internals/styles/forced-colors.css.js";
import { codeSyntaxStyles } from "../internals/ai/code-highlight.js";
import { stepMarkStyles } from "../internals/ai/step-mark.js";

export const terminalOutputStyles = [
  stepMarkStyles,
  codeSyntaxStyles,
  css`
    :host {
      display: block;
      /* In a grid or a row, wide content scrolls or is cut inside; it must not widen the page. */
      min-inline-size: 0;
      box-sizing: border-box;
      font-family: var(--vu-font-sans);
      color: var(--vu-color-foreground);
      --step-mark-size: 16px;
      --term-font-size: var(--vu-font-size-xs);
      --term-line: 1.125rem;
      --term-header: calc(var(--vu-space-1) * 9);
      --term-max-block: 18rem;
    }

    :host([size="lg"]) {
      --term-font-size: var(--vu-font-size-sm);
      --term-line: 1.25rem;
    }

    :host([size="sm"]) {
      --step-mark-size: 14px;
    }

    :host([hidden]) {
      display: none !important;
    }

    [part="base"] {
      position: relative;
      background: var(--vu-color-surface);
      border: var(--vu-border-width) solid var(--vu-color-border);
      border-radius: var(--vu-radius-xl);
      overflow: hidden;
    }

    [part="header"] {
      display: flex;
      align-items: center;
      gap: var(--vu-space-2);
      inline-size: 100%;
      min-block-size: var(--term-header);
      padding-inline: var(--vu-space-3);
      border: 0;
      background: transparent;
      color: inherit;
      font: inherit;
      text-align: start;
      cursor: pointer;
      transition: background-color var(--vu-duration-fast) var(--vu-ease-out-cubic);
    }

    :host([status="running"]) [part="header"] {
      padding-inline-end: calc(var(--vu-space-1) * 10);
    }

    @media (hover: hover) {
      [part="header"]:hover {
        background: var(--vu-color-fill-secondary);
      }
    }

    [part="header"]:focus-visible {
      outline: none;
      box-shadow: var(--vu-focus-ring-inset);
    }

    ${forcedColorsFocusRing('[part="header"]:focus-visible', "calc(-1 * var(--vu-border-width-emphasis))")}

    .run-mark {
      display: grid;
      place-items: center;
      flex: 0 0 auto;
    }

    /* Drawn from code when the result arrives: not on page load, nor when the page shows again. */
    .run-mark .mark-glyph.draw path {
      animation: none;
    }

    [part="command"] {
      flex: 1 1 auto;
      min-inline-size: 0;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      font-size: var(--vu-font-size-sm);
    }

    .cwd {
      color: var(--vu-color-muted);
      margin-inline-end: 0.5ch;
    }

    .prompt {
      color: var(--vu-color-muted);
      margin-inline-end: 1ch;
      user-select: none;
    }

    .exit,
    .duration {
      flex: 0 0 auto;
      font-size: var(--vu-font-size-xs);
      font-variant-numeric: tabular-nums;
      color: var(--vu-color-muted);
    }

    .exit {
      padding: 0 var(--vu-space-1-5);
      border-radius: var(--vu-radius-full);
      background: var(--vu-color-fill-secondary);
      font-family: var(--vu-font-mono);
    }

    .exit.failed {
      color: var(--vu-color-danger-soft-foreground);
      background: var(--vu-color-danger-soft);
    }

    .chevron {
      flex: 0 0 auto;
      color: var(--vu-color-muted);
      font-size: 0.875em;
      transition: transform var(--vu-duration-normal) var(--vu-ease-out-fluid);
    }

    :host([open]) .chevron {
      transform: rotate(90deg);
    }

    .stop {
      position: absolute;
      /* Level with the first line, however high the header is. */
      inset-block-start: calc(var(--term-header) / 2);
      inset-inline-end: var(--vu-space-1);
      translate: 0 -50%;
    }

    .stop vu-icon {
      font-size: 0.7em;
    }

    /* Output: a recessed well under the command, following the newest line while running. */
    [part="output"] {
      margin: 0 var(--vu-space-1-5) var(--vu-space-1-5);
      max-block-size: var(--term-max-block);
      overflow: auto;
      padding: var(--vu-space-2) var(--vu-space-2-5);
      border-radius: var(--vu-radius-md);
      background: var(--vu-color-fill-secondary);
      font-size: var(--term-font-size);
      line-height: var(--term-line);
      white-space: pre-wrap;
      overflow-wrap: anywhere;
      scrollbar-width: thin;
    }

    [part="output"]:focus-visible {
      outline: none;
      box-shadow: var(--vu-focus-ring);
    }

    ${forcedColorsFocusRing('[part="output"]:focus-visible')}

    .ansi-bold {
      font-weight: var(--vu-font-weight-bold);
    }

    .ansi-dim {
      color: var(--vu-color-muted);
    }

    .ansi-red {
      color: var(--vu-color-danger-text);
    }

    .ansi-green {
      color: var(--vu-color-success-text);
    }

    .ansi-yellow {
      color: var(--vu-color-warning-text);
    }

    .ansi-blue {
      color: var(--vu-color-accent-text);
    }

    .ansi-magenta {
      color: var(--code-function);
    }

    [part="approval"] {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: var(--vu-space-2);
      padding: var(--vu-space-2) var(--vu-space-3);
      border-block-start: var(--vu-border-width) solid var(--vu-color-separator);
      background: color-mix(in oklab, var(--vu-color-accent) 6%, transparent);
    }

    .approval-text {
      flex: 1 1 auto;
      font-size: var(--vu-font-size-sm);
      color: var(--vu-color-muted);
    }

    [hidden] {
      display: none !important;
    }

    @media (prefers-reduced-motion: reduce) {
      .chevron {
        transition: none;
      }
    }
  `,
];
