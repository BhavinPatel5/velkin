import { css } from "lit";
import { workMarkStyles } from "../internals/ai/work-mark.js";

export const chatThoughtStepStyles = [
  workMarkStyles,
  css`
    :host {
      display: block;
      box-sizing: border-box;
      font-family: var(--vu-font-sans);
      --step-mark-size: 16px;
      --step-gap: var(--vu-space-2-5);
      --step-line: 1.25rem;
    }

    :host([size="sm"]) {
      --step-mark-size: 14px;
      --step-gap: var(--vu-space-2);
      --step-line: 1rem;
    }

    :host([size="lg"]) {
      --step-mark-size: 18px;
      --step-gap: var(--vu-space-3);
    }

    :host([hidden]) {
      display: none !important;
    }

    [part="base"] {
      display: flex;
      gap: var(--step-gap);
      animation: thought-step-enter var(--vu-duration-enter) var(--vu-ease-out-cubic) both;
    }

    /* The line grows to the step that follows, and draws back when that step goes away. */
    .lane::after {
      transform-origin: top;
      transition: scale var(--vu-duration-enter) var(--vu-ease-out-cubic);
    }

    :host(:last-child) .lane::after,
    :host([last]) .lane::after {
      visibility: inherit;
      scale: 1 0;
      transition-duration: var(--vu-duration-exit);
    }

    /* Mark and first text line share one centre, whichever of the two is taller. */
    .lane {
      --mark-offset: max(0px, (var(--step-line) - var(--step-mark-size)) / 2);
      padding-block-start: var(--mark-offset);
    }

    .lane::after {
      margin-block-end: calc(var(--vu-space-1) - var(--mark-offset));
    }

    [part="body"] {
      flex: 1 1 auto;
      min-inline-size: 0;
      padding-block-start: max(0px, (var(--step-mark-size) - var(--step-line)) / 2);
      padding-block-end: var(--step-gap);
    }

    :host(:last-child) [part="body"],
    :host([last]) [part="body"] {
      padding-block-end: 0;
    }

    [part="title"] {
      display: block;
      font-size: var(--vu-font-size-sm);
      line-height: var(--step-line);
      color: var(--vu-color-foreground);
      unicode-bidi: plaintext;
    }

    :host([size="sm"]) [part="title"] {
      font-size: var(--vu-font-size-xs);
    }

    :host([status="pending"]) [part="title"],
    :host([status="skipped"]) [part="title"] {
      color: var(--vu-color-muted);
    }

    :host([status="skipped"]) [part="title"] {
      text-decoration: line-through;
      text-decoration-color: color-mix(in oklab, var(--vu-color-muted) 60%, transparent);
    }

    [part="description"] {
      display: block;
      margin-block-start: var(--vu-space-0-75);
      font-size: var(--vu-font-size-xs);
      line-height: 1rem;
      color: var(--vu-color-muted);
      unicode-bidi: plaintext;
    }

    /* Each line takes its own direction but aligns with the layout. */
    [part="title"],
    [part="description"] {
      text-align: left;
    }

    :host(:dir(rtl)) [part="title"],
    :host(:dir(rtl)) [part="description"] {
      text-align: right;
    }

    [part="description"][hidden] {
      display: none;
    }

    @keyframes thought-step-enter {
      from {
        opacity: 0;
        transform: translateY(4px);
      }
    }

    @media (prefers-reduced-motion: reduce) {
      [part="base"] {
        animation-name: thought-step-fade;
      }

      .lane::after {
        transition: none;
      }

      @keyframes thought-step-fade {
        from {
          opacity: 0;
        }
      }
    }
  `,
];
