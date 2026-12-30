import { css } from "lit";
import { forcedColorsFocusRing } from "../internals/styles/forced-colors.css.js";
import { foldStyles } from "../internals/ai/fold.css.js";
import { workMarkStyles } from "../internals/ai/work-mark.js";

export const chatToolStyles = [
  workMarkStyles,
  foldStyles,
  css`
    :host {
      display: block;
      /* In a grid or a row, wide content scrolls or is cut inside; it must not widen the page. */
      min-inline-size: 0;
      box-sizing: border-box;
      font-family: var(--vu-font-sans);
      color: var(--vu-color-foreground);
      --step-mark-size: 16px;
      --tool-font-size: var(--vu-font-size-sm);
      --tool-pad: var(--vu-space-3);
    }

    :host([size="sm"]) {
      --step-mark-size: 14px;
      --tool-font-size: var(--vu-font-size-xs);
      --tool-pad: var(--vu-space-2-5);
    }

    :host([size="lg"]) {
      --step-mark-size: 18px;
      --tool-font-size: var(--vu-font-size-md);
      --tool-pad: var(--vu-space-3-5);
    }

    :host([hidden]) {
      display: none !important;
    }

    /* A quiet outline on the page itself, no fill. */
    [part="base"] {
      position: relative;
      background: transparent;
      border: var(--vu-border-width) solid var(--vu-color-border);
      border-radius: var(--vu-radius-xl);
      overflow: hidden;
    }

    [part="header"] {
      display: flex;
      align-items: center;
      gap: var(--vu-space-2);
      inline-size: 100%;
      padding: var(--vu-space-2) var(--tool-pad);
      border: 0;
      background: transparent;
      color: inherit;
      font: inherit;
      font-size: var(--tool-font-size);
      line-height: 1.25rem;
      text-align: start;
      cursor: pointer;
      transition: background-color var(--vu-duration-fast) var(--vu-ease-out-cubic);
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

    /* Done is a green outline check, so a finished call stays quiet. */
    .run-mark .mark[data-mark="complete"] {
      border: 1.5px solid currentColor;
      background: transparent;
      color: var(--vu-color-success-text);
    }

    .run-mark {
      display: grid;
      place-items: center;
      flex: 0 0 auto;
    }

    /* Verb and tool name keep their width (up to 75%); the description takes what is left. */
    [part="label"] {
      display: inline-flex;
      align-items: baseline;
      gap: var(--vu-space-1-5);
      flex: 0 0 auto;
      max-inline-size: 75%;
      min-inline-size: 0;
      color: var(--vu-color-muted);
    }

    .verb,
    [part="label"] vu-text-shimmer {
      flex: 0 0 auto;
      white-space: nowrap;
    }

    [part="name"] {
      min-inline-size: 0;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      font-family: var(--vu-font-mono);
      font-size: 0.92em;
      /* Shorter than the verb's line, so the mono font does not push the row off centre. */
      line-height: 1.25;
      color: var(--vu-color-foreground);
      direction: ltr;
    }

    /* The description gives way before the tool name does. */
    [part="description"] {
      flex: 1 100 auto;
      min-inline-size: 0;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      color: var(--vu-color-muted);
    }

    [part="elapsed"] {
      flex: 0 0 auto;
      color: var(--vu-color-muted);
      font-variant-numeric: tabular-nums;
    }

    :host([status="denied"]) [part="name"] {
      color: var(--vu-color-muted);
    }

    [part="chevron"] {
      flex: 0 0 auto;
      margin-inline-start: auto;
      color: var(--vu-color-muted);
      font-size: 0.875em;
      transition: transform var(--vu-duration-normal) var(--vu-ease-out-fluid);
    }

    :host([open]) [part="chevron"] {
      transform: rotate(90deg);
    }

    [part="panel"] {
      display: grid;
      gap: var(--vu-space-2-5);
      padding: var(--vu-space-1) var(--tool-pad) var(--tool-pad);
    }

    [part="section"] {
      display: grid;
      gap: var(--vu-space-1);
      min-inline-size: 0;
    }

    .section-title {
      font-size: var(--vu-font-size-xs);
      font-weight: var(--vu-font-weight-medium);
      color: var(--vu-color-muted);
    }

    [part="code"] {
      margin: 0;
      max-block-size: 16rem;
      overflow: auto;
      padding: var(--vu-space-2) var(--vu-space-2-5);
      border-radius: var(--vu-radius-md);
      background: var(--vu-color-fill-secondary);
      font-family: var(--vu-font-mono);
      font-size: var(--vu-font-size-xs);
      line-height: 1.125rem;
      white-space: pre-wrap;
      word-break: break-word;
      direction: ltr;
      text-align: left;
      scrollbar-width: thin;
    }

    [part="code"]:focus-visible {
      outline: none;
      box-shadow: var(--vu-focus-ring);
    }

    ${forcedColorsFocusRing('[part="code"]:focus-visible')}

    .error .section-title {
      color: var(--vu-color-danger-text);
    }

    .error [part="code"] {
      background: var(--vu-color-danger-soft);
      color: var(--vu-color-danger-soft-foreground);
      font-family: var(--vu-font-sans);
      font-size: var(--tool-font-size);
      line-height: 1.25rem;
      white-space: normal;
      direction: inherit;
      text-align: start;
    }

    [part="approval"] {
      display: flex;
      justify-content: flex-end;
      flex-wrap: wrap;
      gap: var(--vu-space-2);
      padding: var(--vu-space-2-5) var(--tool-pad);
      border-block-start: var(--vu-border-width) solid var(--vu-color-separator);
      background: color-mix(in oklab, var(--vu-color-accent) 6%, transparent);
    }

    [hidden] {
      display: none !important;
    }

    @media (prefers-reduced-motion: reduce) {
      [part="chevron"] {
        transition: none;
      }
    }
  `,
];
