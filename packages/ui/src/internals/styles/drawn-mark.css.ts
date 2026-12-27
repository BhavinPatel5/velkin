import { css, html, svg, type TemplateResult } from "lit";

/** Marks that draw themselves like a pen stroke. */
export type DrawnMarkKind = "check" | "cross" | "dash";

/* Icons come from vu-icon, but a filled glyph cannot be drawn along its line: these are strokes. */
const PATHS: Record<DrawnMarkKind, readonly string[]> = {
  check: ["M5 12.5 10 17.5 19 7"],
  cross: ["M7 7 17 17", "M17 7 7 17"],
  dash: ["M6 12H18"],
};

/**
 * A decorative mark, `1em` square in `currentColor`; keep it mounted and flip `drawn`. Name the
 * state in text or ARIA beside it.
 */
export function renderDrawnMark(kind: DrawnMarkKind, drawn: boolean): TemplateResult {
  return html`<svg class="drawn-mark" viewBox="0 0 24 24" aria-hidden="true" ?data-drawn=${drawn}>
    ${PATHS[kind].map((d) => svg`<path d=${d} pathLength="1"></path>`)}
  </svg>`;
}

/** Draws a mark that was just rendered as drawn; without this call it shows finished (first paint). */
export function drawMark(root: ParentNode): void {
  const mark = root.querySelector(".drawn-mark");
  if (!mark) return;
  mark.removeAttribute("data-drawn");
  mark.getBoundingClientRect();
  /* If its finished look was already measured, the line would only start to undraw here. */
  for (const a of mark.getAnimations?.({ subtree: true }) ?? []) a.finish();
  mark.getBoundingClientRect();
  mark.setAttribute("data-drawn", "");
}

export const drawnMarkStyles = css`
  .drawn-mark {
    display: block;
    inline-size: 1em;
    block-size: 1em;
    overflow: visible;
    fill: none;
    stroke: currentColor;
    stroke-width: 2.5;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  .drawn-mark path {
    stroke-dasharray: 1;
    stroke-dashoffset: 1;
    /* A round cap would leave a dot at the start of an undrawn line. */
    opacity: 0;
    transition:
      stroke-dashoffset var(--vu-duration-exit) var(--vu-ease-in-out-cubic),
      opacity var(--vu-duration-exit) var(--vu-ease-linear);
  }
  .drawn-mark[data-drawn] path {
    stroke-dashoffset: 0;
    opacity: 1;
    transition:
      stroke-dashoffset var(--vu-duration-enter) var(--vu-ease-out-cubic),
      opacity var(--vu-duration-instant);
  }
  /* The second line of a cross follows the first. */
  .drawn-mark[data-drawn] path + path {
    transition-delay: var(--vu-duration-fast);
  }
  @media (prefers-reduced-motion: reduce) {
    .drawn-mark path,
    .drawn-mark[data-drawn] path {
      stroke-dashoffset: 0;
      transition: opacity var(--vu-duration-fast) var(--vu-ease-linear);
    }
  }
`;
