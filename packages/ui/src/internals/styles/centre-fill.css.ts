import { css, unsafeCSS, type CSSResult } from "lit";

/**
 * Colour that grows from the middle of a glyph and drains faster than it fills. In calm themes the
 * times are zero, so the colour changes at once. Set `--centre-fill-delay` per item for a wave.
 */
export const centreFillTokens = css`
  :host {
    --centre-fill-in: calc(var(--vu-motion-amount, 0) * var(--vu-duration-enter));
    --centre-fill-out: calc(var(--vu-motion-amount, 0) * var(--vu-duration-exit));
    --centre-fill-at: 50% 55%;
    --centre-fill-delay: var(--vu-duration-instant);
  }
`;

/** Fill rules for `layer`; `on` is the full selector of the filled state. */
export function centreFill(layer: string, on: string): CSSResult {
  const l = unsafeCSS(`:is(${layer})`);
  return css`
    ${l} {
      clip-path: circle(0% at var(--centre-fill-at));
      transition: clip-path var(--centre-fill-out) var(--vu-ease-out-cubic) var(--centre-fill-delay);
    }
    ${unsafeCSS(on)} {
      /* Past the corners of a square box, so nothing stays cut off. */
      clip-path: circle(80% at var(--centre-fill-at));
      transition: clip-path var(--centre-fill-in) var(--vu-ease-out-cubic) var(--centre-fill-delay);
    }
    @media (prefers-reduced-motion: reduce) {
      ${l}, ${unsafeCSS(on)} {
        transition: none;
      }
    }
  `;
}
