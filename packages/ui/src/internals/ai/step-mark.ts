import { css, html, svg, type TemplateResult } from "lit";
import { msg } from "../utils/localize.js";

/** Run state shared by reasoning, thought chains, tools and agent plans. */
export type VuRunStatus = "streaming" | "complete" | "stopped" | "error";

/** Step / task state shown in the indicator lane. */
export type VuStepStatus = "pending" | "active" | "complete" | "error" | "skipped";

/** Every mark the lane can draw (`interrupted` derives from an active step in a stopped run). */
export type VuStepMark = VuStepStatus | "requires-action" | "interrupted" | "none";

/** True for run states that ended without finishing. */
export function isRunInterrupted(run: string | undefined): boolean {
  return run === "stopped" || run === "error";
}

/** The mark to draw for a step, given the run it belongs to. */
export function resolveStepMark(status: string | undefined, run: string | undefined): VuStepMark {
  if (status === "active" && isRunInterrupted(run)) return "interrupted";
  switch (status) {
    case "pending":
    case "active":
    case "complete":
    case "error":
    case "skipped":
    case "requires-action":
      return status;
    default:
      return "none";
  }
}

/** Visually hidden status word read before each step. */
export function stepStatusText(mark: VuStepMark): string {
  switch (mark) {
    case "pending":
      return msg("Not started", { desc: "Step status: not started yet." });
    case "active":
      return msg("In progress", { desc: "Step status: running now." });
    case "complete":
      return msg("Completed", { desc: "Step status: finished." });
    case "error":
      return msg("Failed", { desc: "Step status: failed." });
    case "skipped":
      return msg("Skipped", { desc: "Step status: skipped." });
    case "requires-action":
      return msg("Needs your input", { desc: "Step status: waiting for the user." });
    case "interrupted":
      return msg("Didn't finish", { desc: "Step status: stopped before finishing." });
    default:
      return "";
  }
}

const glyph = (d: string, cls = "") =>
  html`<svg class="mark-glyph ${cls}" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
    ${svg`<path d=${d} pathLength="1"></path>`}
  </svg>`;

/** Decorative mark for the indicator lane (always `aria-hidden`). */
export function renderStepMark(mark: VuStepMark): TemplateResult {
  let inner: TemplateResult | string = "";
  if (mark === "complete") inner = glyph("M4.5 8.25 7 10.75 11.5 5.5", "draw");
  else if (mark === "error") inner = glyph("M5.5 5.5 10.5 10.5 M10.5 5.5 5.5 10.5");
  else if (mark === "skipped") inner = glyph("M5 8h6");
  return html`<span class="mark" data-mark=${mark} aria-hidden="true">${inner}</span>`;
}

/**
 * Lane + mark styles. Hosts lay out `.lane` (mark + connector) beside their body and set
 * `--step-mark-size` per size.
 */
export const stepMarkStyles = css`
  .lane {
    position: relative;
    display: flex;
    flex-direction: column;
    align-items: center;
    flex: 0 0 auto;
    inline-size: var(--step-mark-size);
  }

  /* Connector to the next step: a hairline from under the mark to the row's end. */
  .lane::after {
    content: "";
    flex: 1 1 auto;
    inline-size: var(--vu-border-width);
    min-block-size: var(--vu-space-2);
    margin-block: var(--vu-space-1);
    background: var(--vu-color-separator);
    border-radius: var(--vu-radius-full);
  }

  :host(:last-child) .lane::after,
  :host([last]) .lane::after {
    visibility: hidden;
  }

  .mark {
    position: relative;
    display: grid;
    place-items: center;
    flex: 0 0 auto;
    inline-size: var(--step-mark-size);
    block-size: var(--step-mark-size);
    border-radius: var(--vu-radius-full);
    box-sizing: border-box;
    color: var(--vu-color-muted);
    transition:
      background-color var(--vu-duration-normal) var(--vu-ease-out-cubic),
      border-color var(--vu-duration-normal) var(--vu-ease-out-cubic),
      color var(--vu-duration-normal) var(--vu-ease-out-cubic);
  }

  .mark-glyph {
    inline-size: 100%;
    block-size: 100%;
    fill: none;
    stroke: currentColor;
    stroke-width: 1.75;
    stroke-linecap: round;
    stroke-linejoin: round;
  }

  /* The check draws itself in when a step completes. */
  .mark-glyph.draw path {
    stroke-dasharray: 1;
    stroke-dashoffset: 0;
    animation: step-mark-draw var(--vu-duration-slow) var(--vu-ease-out-cubic) both;
  }

  @keyframes step-mark-draw {
    from {
      stroke-dashoffset: 1;
    }
  }

  /* Neutral (no status): a small dot. */
  .mark[data-mark="none"]::before {
    content: "";
    inline-size: calc(var(--step-mark-size) * 0.375);
    block-size: calc(var(--step-mark-size) * 0.375);
    border-radius: inherit;
    background: var(--vu-color-muted);
  }

  .mark[data-mark="pending"],
  .mark[data-mark="skipped"],
  .mark[data-mark="interrupted"] {
    border: 1.5px solid color-mix(in oklab, var(--vu-color-muted) 55%, transparent);
  }

  .mark[data-mark="pending"] {
    border-style: dashed;
  }

  /* Active: an accent arc turning on a faint track. */
  .mark[data-mark="active"] {
    background: var(--vu-color-accent-soft);
    border: 1.5px solid color-mix(in oklab, var(--vu-color-accent) 22%, transparent);
  }

  .mark[data-mark="active"]::before {
    content: "";
    position: absolute;
    inset: -1.5px;
    border-radius: inherit;
    border: 1.5px solid transparent;
    border-block-start-color: var(--vu-color-accent);
    animation: vu-spin var(--vu-duration-spin) var(--vu-ease-linear) infinite;
  }

  .mark[data-mark="complete"] {
    background: var(--vu-color-accent);
    color: var(--vu-color-accent-foreground);
  }

  .mark[data-mark="error"] {
    background: var(--vu-color-danger);
    color: var(--vu-color-danger-foreground);
  }

  /* Needs input: an accent ring around a solid accent core. */
  .mark[data-mark="requires-action"] {
    border: 1.5px solid var(--vu-color-accent);
  }

  .mark[data-mark="requires-action"]::before {
    content: "";
    inline-size: 45%;
    block-size: 45%;
    border-radius: inherit;
    background: var(--vu-color-accent);
  }

  .visually-hidden {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    margin: -1px;
    padding: 0;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
    border: 0;
  }

  @keyframes vu-spin {
    to {
      transform: rotate(360deg);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .mark,
    .mark-glyph.draw path {
      transition: none;
      animation: none;
    }

    .mark[data-mark="active"]::before {
      animation: none;
      border-color: var(--vu-color-accent);
      border-inline-start-color: transparent;
      border-block-end-color: transparent;
    }
  }

  @media (forced-colors: active) {
    .mark {
      forced-color-adjust: none;
      border-color: CanvasText;
      color: CanvasText;
    }

    .mark[data-mark="complete"],
    .mark[data-mark="error"],
    .mark[data-mark="requires-action"]::before,
    .mark[data-mark="none"]::before {
      background: Highlight;
      color: HighlightText;
    }
  }
`;
