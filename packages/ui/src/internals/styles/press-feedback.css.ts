import { css, unsafeCSS, type CSSResult } from "lit";

/**
 * Press micro-interaction within the rule-71 budget: `scale(0.97)` and/or `translateY(1px)` on the
 * visual surface at `--vu-duration-fast`, reset under reduced motion. Optional hover lift is gated
 * by `@media (hover: hover)`.
 *
 * Uses the individual `scale` / `translate` properties, so it composes with a surface's own
 * `transform` (rotations, drag offsets) instead of replacing it.
 */
export const pressFeedbackTokens = css`
  :host {
    --press-scale: var(--vu-press-scale, 0.97);
    --press-nudge: 1px;
    --press-lift: 1px;
    --press-lift-shadow: var(--vu-shadow-raised);
    /* Append to your own transition list when you pass { transition: false }. */
    --press-transition:
      scale var(--vu-duration-press) var(--vu-ease-out-fluid),
      translate var(--vu-duration-press) var(--vu-ease-out-fluid);
  }
`;

export type PressFeedbackMode = "scale" | "nudge" | "both";

export interface PressFeedbackOptions {
  /** `scale` (chips, FAB, swatches), `nudge` (links, chrome items, rows), `both` (buttons). Default `scale`. */
  mode?: PressFeedbackMode;
  /** Full pressed selector. Default `<surface>:active`. Use e.g. `.trigger:active [part="base"]`. */
  active?: string;
  /** Full hover selector for the lift. Default `<surface>:hover`. Only used with `lift`. */
  hover?: string;
  /** Hover lift: `translate: 0 -1px` + raised shadow. Default `false`. */
  lift?: boolean;
  /** Write `transition: var(--press-transition)`. Default `true`; pass `false` when the surface owns a transition list. */
  transition?: boolean;
  /** Full selector(s) for states that must not press (disabled, loading). */
  inert?: string;
}

/** Press (and optional lift) on `surface`. Selectors are static author strings. */
export function pressFeedback(surface: string, options: PressFeedbackOptions = {}): CSSResult {
  const s = `:is(${surface})`;
  const mode = options.mode ?? "scale";
  const active = unsafeCSS(options.active ?? `${s}:active`);
  const hover = unsafeCSS(options.hover ?? `${s}:hover`);
  const scale =
    mode === "nudge"
      ? css``
      : css`
          scale: var(--press-scale);
        `;
  const nudge =
    mode === "scale"
      ? css``
      : css`
          translate: 0 var(--press-nudge);
        `;
  const transition =
    options.transition === false
      ? css``
      : css`
          ${unsafeCSS(s)} {
            transition: var(--press-transition);
          }
        `;
  const lift = options.lift
    ? css`
        @media (hover: hover) {
          ${hover} {
            translate: 0 calc(-1 * var(--press-lift));
            box-shadow: var(--press-lift-shadow);
          }
        }
      `
    : css``;
  const inert = options.inert
    ? css`
        ${unsafeCSS(options.inert)} {
          scale: none;
          translate: none;
        }
      `
    : css``;
  return css`
    ${transition}
    ${lift}

    ${active} {
      ${scale}
      ${nudge}
    }

    ${inert}

    @media (prefers-reduced-motion: reduce) {
      ${unsafeCSS(s)} {
        transition-duration: var(--vu-duration-instant);
      }

      ${active}${options.lift ? unsafeCSS(`, ${options.hover ?? `${s}:hover`}`) : css``} {
        scale: none;
        translate: none;
      }
    }
  `;
}
