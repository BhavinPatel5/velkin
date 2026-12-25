import { css, unsafeCSS, type CSSResult } from "lit";

/**
 * Loading indicators: spinner arc, progress ring stroke, indeterminate bar, skeleton pulse and
 * shimmer. One size scale (`--vu-indicator-size-*`), one spin period (`--vu-duration-spin`), one
 * idle-loop period (`--vu-duration-pulse`, never `--vu-duration-slow`).
 *
 * Reduced motion (spec §8): no infinite animation runs. Spinners show a static arc on a faint
 * ring, indeterminate bars a static partial fill, skeletons a flat fill. Pair every loader with
 * `aria-busy` / `role="status"` text so state never depends on motion.
 * Forced colours: a `Highlight` arc / fill on a transparent ring.
 */
export const loaderTokens = css`
  :host {
    --loader-size: var(--vu-indicator-size-md);
    /* ~1/8 of the glyph with a 2px floor, so sm stays visible. */
    --loader-stroke: max(var(--vu-border-width-emphasis), calc(var(--loader-size) / 8));
    --loader-color: currentColor;
    --loader-track-color: color-mix(in oklab, currentColor 20%, transparent);
    --loader-spin-period: var(--vu-duration-spin);
    --loader-pulse-period: var(--vu-duration-pulse);
    /* Fill scale so placeholder shapes never vanish into the grey page. */
    --loader-skeleton-bg: var(--vu-color-fill-secondary);
    --loader-skeleton-highlight: var(--surface-tone-hover, var(--vu-color-surface-hover));
  }

  :host([size="sm"]) {
    --loader-size: var(--vu-indicator-size-sm);
  }

  :host([size="lg"]) {
    --loader-size: var(--vu-indicator-size-lg);
  }
`;

/** Rotating border arc (`vu-spinner`, button / chip loading, carousel loader). */
export function spinnerArc(arc: string): CSSResult {
  const a = unsafeCSS(`:is(${arc})`);
  return css`
    ${a} {
      box-sizing: border-box;
      display: inline-block;
      flex: none;
      inline-size: var(--loader-size);
      block-size: var(--loader-size);
      border-radius: 50%;
      border: var(--loader-stroke) solid var(--loader-track-color);
      border-block-start-color: var(--loader-color);
      animation: vu-loader-spin var(--loader-spin-period) var(--vu-ease-linear) infinite;
    }

    @keyframes vu-loader-spin {
      to {
        rotate: 1turn;
      }
    }

    @media (prefers-reduced-motion: reduce) {
      ${a} {
        animation: none;
        rotate: 0.125turn;
      }
    }

    @media (forced-colors: active) {
      ${a} {
        forced-color-adjust: none;
        border-color: transparent;
        border-block-start-color: Highlight;
      }
    }
  `;
}

/**
 * SVG progress ring: `track` / `arc` are `<circle>`s. The arc length comes from the component
 * (`stroke-dasharray` / `stroke-dashoffset`); this sets size, stroke and colours.
 */
export function progressRing(track: string, arc: string): CSSResult {
  return css`
    ${unsafeCSS(`:is(${track})`)} {
      fill: none;
      stroke: var(--loader-track-color);
      stroke-width: var(--loader-stroke);
    }

    ${unsafeCSS(`:is(${arc})`)} {
      fill: none;
      stroke: var(--loader-color);
      stroke-width: var(--loader-stroke);
      stroke-linecap: round;
    }

    @media (forced-colors: active) {
      ${unsafeCSS(`:is(${track})`)} {
        stroke: transparent;
      }

      ${unsafeCSS(`:is(${arc})`)} {
        stroke: Highlight;
      }
    }
  `;
}

/**
 * Indeterminate linear bar: `bar` is a full-width child of a clipping track that slides with
 * `translate` only (never `width` / `left`).
 */
export function indeterminateBar(bar: string): CSSResult {
  const b = unsafeCSS(`:is(${bar})`);
  return css`
    ${b} {
      position: absolute;
      inset: 0;
      background: var(--loader-color);
      scale: 0.4 1;
      transform-origin: 0 50%;
      animation: vu-loader-indeterminate var(--loader-pulse-period) var(--vu-ease-in-out-cubic)
        infinite;
    }

    @keyframes vu-loader-indeterminate {
      from {
        translate: calc(var(--vu-dir, 1) * -40%) 0;
      }
      to {
        translate: calc(var(--vu-dir, 1) * 100%) 0;
      }
    }

    :host(:dir(rtl)) ${b} {
      transform-origin: 100% 50%;
    }

    @media (prefers-reduced-motion: reduce) {
      ${b} {
        animation: none;
        translate: none;
      }
    }

    @media (forced-colors: active) {
      ${b} {
        forced-color-adjust: none;
        background: Highlight;
      }
    }
  `;
}

/** Skeleton opacity pulse at the idle-loop period. */
export function skeletonPulse(block: string): CSSResult {
  const b = unsafeCSS(`:is(${block})`);
  return css`
    ${b} {
      background-color: var(--loader-skeleton-bg);
      animation: vu-loader-pulse var(--loader-pulse-period) var(--vu-ease-in-out-cubic) infinite;
    }

    @keyframes vu-loader-pulse {
      50% {
        opacity: var(--vu-opacity-muted);
      }
    }

    @media (prefers-reduced-motion: reduce) {
      ${b} {
        animation: none;
      }
    }

    @media (forced-colors: active) {
      ${b} {
        forced-color-adjust: none;
        background-color: GrayText;
      }
    }
  `;
}

/**
 * Skeleton shimmer: a highlight band on `::after` sweeping in the reading direction.
 * `block` must clip (`overflow: hidden`) and be positioned.
 */
export function skeletonShimmer(block: string): CSSResult {
  const b = unsafeCSS(`:is(${block})`);
  return css`
    ${b} {
      background-color: var(--loader-skeleton-bg);
    }

    ${b}::after {
      content: "";
      position: absolute;
      inset: 0;
      background-image: linear-gradient(
        90deg,
        transparent,
        var(--loader-skeleton-highlight),
        transparent
      );
      translate: -100% 0;
      animation: vu-loader-shimmer var(--loader-pulse-period) var(--vu-ease-linear) infinite;
    }

    @keyframes vu-loader-shimmer {
      from {
        translate: calc(var(--vu-dir, 1) * -100%) 0;
      }
      to {
        translate: calc(var(--vu-dir, 1) * 100%) 0;
      }
    }

    @media (prefers-reduced-motion: reduce) {
      ${b}::after {
        animation: none;
        display: none;
      }
    }

    @media (forced-colors: active) {
      ${b} {
        forced-color-adjust: none;
        background-color: GrayText;
      }

      ${b}::after {
        display: none;
      }
    }
  `;
}
