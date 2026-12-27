import { css } from "lit";
import { forcedColorsFocusRing } from "../internals/styles/forced-colors.css.js";
import { workMarkStyles } from "../internals/ai/work-mark.js";
import { digitStyles } from "../internals/styles/rolling-digits.css.js";

export const agentProgressStyles = [
  workMarkStyles,
  digitStyles,
  css`
    :host {
      display: block;
      box-sizing: border-box;
      font-family: var(--vu-font-sans);
      color: var(--vu-color-foreground);
      --step-mark-size: 16px;
      --agent-pad: var(--vu-space-3-5);
      --agent-font-size: var(--vu-font-size-sm);
    }

    :host([size="sm"]) {
      --step-mark-size: 14px;
      --agent-pad: var(--vu-space-2-5);
      --agent-font-size: var(--vu-font-size-xs);
    }

    :host([hidden]) {
      display: none !important;
    }

    /* Card: the shared surface recipe (fill, hairline, radius, resting elevation). */
    :host([variant="card"]) [part="base"] {
      background: var(--vu-color-surface);
      border: var(--vu-border-width) solid var(--vu-color-border);
      border-radius: var(--vu-radius-surface);
      box-shadow: var(--vu-shadow-surface);
      overflow: hidden;
    }

    [part="heading"] {
      display: flex;
      align-items: center;
      gap: var(--vu-space-2);
      margin: 0;
      font: inherit;
    }

    :host([variant="card"]) [part="heading"] {
      padding: var(--vu-space-1-5);
    }

    .heading-wrap {
      display: flex;
      flex: 1 1 auto;
      min-inline-size: 0;
    }

    [part="header"] {
      flex: 1 1 auto;
      min-inline-size: 0;
      display: flex;
      align-items: center;
      gap: var(--vu-space-2-5);
      padding: var(--vu-space-2);
      border: 0;
      border-radius: calc(var(--vu-radius-surface) - var(--vu-space-1-5));
      background: transparent;
      color: inherit;
      font: inherit;
      font-size: var(--agent-font-size);
      text-align: start;
      cursor: pointer;
      transition: background-color var(--vu-duration-fast) var(--vu-ease-out-cubic);
    }

    :host([variant="plain"]) .heading-wrap,
    :host([variant="plain"]) [part="header"],
    :host([variant="plain"]) [part="summary"] {
      flex: 0 1 auto;
    }

    :host([variant="plain"]) [part="header"] {
      margin-inline-start: calc(var(--vu-space-2) * -1);
      border-radius: var(--vu-radius-md);
    }

    @media (hover: hover) {
      [part="header"]:hover {
        background: var(--vu-color-fill-secondary);
      }
    }

    [part="header"]:active {
      background: var(--vu-color-fill);
    }

    [part="header"]:focus-visible {
      outline: none;
      box-shadow: var(--vu-focus-ring);
    }

    ${forcedColorsFocusRing('[part="header"]:focus-visible')}

    .run-mark {
      display: grid;
      place-items: center;
      flex: 0 0 auto;
    }

    [part="title"] {
      flex: 0 1 auto;
      min-inline-size: 0;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      font-weight: var(--vu-font-weight-semibold);
    }

    [part="summary"] {
      flex: 1 1 auto;
      min-inline-size: 0;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      color: var(--vu-color-muted);
      font-variant-numeric: tabular-nums;
    }

    :host([status="error"]) [part="summary"] {
      color: var(--vu-color-danger-text);
    }

    :host([status="awaiting-input"]) [part="summary"] {
      color: var(--vu-color-accent-text);
    }

    [part="chevron"] {
      flex: 0 0 auto;
      color: var(--vu-color-muted);
      font-size: 0.875em;
      transition: transform var(--vu-duration-normal) var(--vu-ease-out-fluid);
    }

    :host([open]) [part="chevron"] {
      transform: rotate(90deg);
    }

    [part="header-action"] {
      display: flex;
      align-items: center;
      gap: var(--vu-space-1);
      flex: 0 0 auto;
    }

    [part="header-action"][hidden] {
      display: none;
    }

    [part="content"] {
      animation: agent-reveal var(--vu-duration-enter) var(--vu-ease-out-cubic) both;
    }

    :host([variant="card"]) [part="content"] {
      padding: var(--vu-space-1) var(--agent-pad) var(--agent-pad);
    }

    :host([variant="plain"]) [part="content"] {
      padding-block: var(--vu-space-2) 0;
    }

    [part="list"] {
      margin: 0;
      padding: 0;
      list-style: none;
    }

    [part="footer"] {
      margin-block-start: var(--vu-space-3);
      padding-block-start: var(--vu-space-3);
      border-block-start: var(--vu-border-width) solid var(--vu-color-separator);
      font-size: var(--agent-font-size);
    }

    [hidden] {
      display: none !important;
    }

    @keyframes agent-reveal {
      from {
        opacity: 0;
        transform: translateY(-2px);
      }
    }

    @media (prefers-reduced-motion: reduce) {
      [part="chevron"] {
        transition: none;
      }

      [part="content"] {
        animation-name: agent-fade;
      }

      @keyframes agent-fade {
        from {
          opacity: 0;
        }
      }
    }
  `,
];
