import { css } from "lit";
import { workMarkStyles } from "../internals/ai/work-mark.js";

export const agentProgressTaskStyles = [
  workMarkStyles,
  css`
    :host {
      display: block;
      box-sizing: border-box;
      font-family: var(--vu-font-sans);
      --step-mark-size: 16px;
      --task-gap: var(--vu-space-2-5);
      --task-font-size: var(--vu-font-size-sm);
      --task-line: 1.25rem;
    }

    :host([size="sm"]) {
      --step-mark-size: 14px;
      --task-gap: var(--vu-space-2);
      --task-font-size: var(--vu-font-size-xs);
      --task-line: 1rem;
    }

    :host([hidden]) {
      display: none !important;
    }

    [part="base"] {
      display: flex;
      gap: var(--task-gap);
      animation: agent-task-enter var(--vu-duration-enter) var(--vu-ease-out-cubic) both;
    }

    /* Mark and first text line share one centre, whichever of the two is taller. */
    .lane {
      --mark-offset: max(0px, (var(--task-line) - var(--step-mark-size)) / 2);
      padding-block-start: var(--mark-offset);
    }

    .lane::after {
      margin-block-end: calc(var(--vu-space-1) - var(--mark-offset));
    }

    [part="body"] {
      flex: 1 1 auto;
      min-inline-size: 0;
      padding-block-start: max(0px, (var(--step-mark-size) - var(--task-line)) / 2);
      padding-block-end: var(--task-gap);
    }

    :host([last]) [part="body"] {
      padding-block-end: 0;
    }

    [part="row"] {
      display: flex;
      align-items: baseline;
      gap: var(--vu-space-2);
    }

    [part="title"] {
      flex: 1 1 auto;
      min-inline-size: 0;
      font-size: var(--task-font-size);
      line-height: var(--task-line);
      color: var(--vu-color-foreground);
      unicode-bidi: plaintext;
      text-align: left;
    }

    :host(:dir(rtl)) [part="title"],
    :host(:dir(rtl)) [part="description"] {
      text-align: right;
    }

    :host([status="pending"]) [part="title"],
    :host([status="skipped"]) [part="title"] {
      color: var(--vu-color-muted);
    }

    :host([status="skipped"]) [part="title"] {
      text-decoration: line-through;
      text-decoration-color: color-mix(in oklab, var(--vu-color-muted) 60%, transparent);
    }

    [part="meta"] {
      flex: 0 0 auto;
      font-size: var(--vu-font-size-xs);
      line-height: var(--task-line);
      color: var(--vu-color-muted);
      font-variant-numeric: tabular-nums;
    }

    [part="description"] {
      display: block;
      margin-block-start: var(--vu-space-0-75);
      font-size: var(--vu-font-size-xs);
      line-height: 1rem;
      color: var(--vu-color-muted);
      unicode-bidi: plaintext;
      text-align: left;
    }

    [part="actions"] {
      display: flex;
      flex-wrap: wrap;
      gap: var(--vu-space-2);
      margin-block-start: var(--vu-space-2);
      animation: agent-task-actions var(--vu-duration-enter) var(--vu-ease-spring) both;
    }

    [part="detail"] {
      margin-block-start: var(--vu-space-2);
    }

    [hidden] {
      display: none !important;
    }

    @keyframes agent-task-enter {
      from {
        opacity: 0;
        transform: translateY(4px);
      }
    }

    @keyframes agent-task-actions {
      from {
        opacity: 0;
        transform: translateY(-4px) scale(0.98);
      }
    }

    @media (prefers-reduced-motion: reduce) {
      [part="base"],
      [part="actions"] {
        animation-name: agent-task-fade;
        animation-timing-function: var(--vu-ease-out-cubic);
      }

      @keyframes agent-task-fade {
        from {
          opacity: 0;
        }
      }
    }
  `,
];
