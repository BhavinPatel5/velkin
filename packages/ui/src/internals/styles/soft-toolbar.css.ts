import { css, unsafeCSS, type CSSResult } from "lit";

/**
 * Small floating toolbars (prompt navigator, answer branches, message actions): one soft gray
 * capsule with no stroke or shadow. The fill is opaque because they can sit over a transcript.
 */
export function softToolbar(selector: string): CSSResult {
  return css`
    ${unsafeCSS(selector)} {
      padding: var(--vu-space-half);
      /* Transparent stroke: only forced colours paint it. */
      border: var(--vu-border-width) solid transparent;
      /* A capsule on one row, still a sane corner when the actions wrap. */
      border-radius: calc(var(--vu-spacing) * 4.5);
      background: color-mix(in oklab, var(--vu-color-foreground) 8%, var(--vu-color-surface));
      background-clip: border-box;
    }
  `;
}
