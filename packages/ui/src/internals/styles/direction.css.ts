import { css, unsafeCSS, type CSSResult } from "lit";

/**
 * Writing-direction sign for transforms and keyframes, which have no logical form.
 * `--vu-dir` is `1` in LTR and `-1` in RTL; multiply physical x offsets by it:
 * `translate: calc(var(--vu-dir) * 100%) 0`, `scale: var(--vu-dir) 1`.
 *
 * `:dir()` follows inherited direction (an ancestor `dir="rtl"`), which `[dir]` selectors cannot.
 * Use logical properties (`inset-inline-start`, `margin-inline`, …) first; reach for
 * `--vu-dir` only for transforms, keyframes, gradients and inset box-shadow offsets.
 */
export const directionHost = css`
  :host {
    --vu-dir: 1;
  }

  :host(:dir(rtl)) {
    --vu-dir: -1;
  }
`;

/**
 * Mirrors directional glyphs (chevrons, arrows, "back", indent) in RTL.
 * Never mirror non-directional icons (check, close, search, media play, clocks, logos).
 * Uses the individual `scale` property, so it composes with an icon's own `transform` / `rotate`.
 */
export function mirrorInRtl(selector: string): CSSResult {
  return css`
    ${unsafeCSS(selector)} {
      scale: var(--vu-dir, 1) 1;
    }
  `;
}
