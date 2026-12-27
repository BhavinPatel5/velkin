import { css, unsafeCSS, type CSSResult } from "lit";

/**
 * Value thumbs (slider, range, colour area / slider, switch-like knobs): one size scale,
 * a 24px hit box, a 3:1 control-border ring, raised elevation, focus / hover rings, press scale.
 *
 * Plus native-range geometry: a native `<input type="range">` centres its thumb at
 * `tw/2 + p * (W - tw)`, not `p * W`. Fill and the visual thumb must use the same formula
 * or they drift apart at the ends. Both are positioned with `translate` only.
 */
export const valueThumbTokens = css`
  :host {
    --value-thumb-size: var(--vu-thumb-size-md);
    /* The slider knob is white in light and dark mode (as the switch knob). */
    --value-thumb-bg: var(--vu-white);
    --value-thumb-ring-color: var(--vu-color-control-border);
    --value-thumb-ring-width: var(--vu-border-width);
    --value-thumb-shadow: var(--vu-shadow-raised);
    --value-thumb-hover-ring: 0 0 0 var(--vu-space-1)
      color-mix(in oklab, var(--value-thumb-accent, var(--vu-color-accent)) 16%, transparent);
    --value-thumb-focus-ring: var(--vu-focus-ring);
    --value-thumb-press-scale: 1.1;
    --value-thumb-radius: var(--vu-radius-full);
  }

  :host([size="sm"]) {
    --value-thumb-size: var(--vu-thumb-size-sm);
  }

  :host([size="lg"]) {
    --value-thumb-size: var(--vu-thumb-size-lg);
  }
`;

export interface ValueThumbSelectors {
  /** Visual thumb element(s). */
  thumb: string;
  /** Full selector for the focused thumb. Default `<thumb>:focus-visible`. */
  focus?: string;
  /** Full selector for the hovered thumb. Default `:host(:not([disabled])) <thumb>:hover`. */
  hover?: string;
  /** Full selector for the pressed / dragging thumb. Default `<thumb>:active, :host([dragging]) <thumb>`. */
  active?: string;
}

/** Thumb visuals. Selectors are static author strings. */
export function valueThumb(selectors: ValueThumbSelectors): CSSResult {
  const t = `:is(${selectors.thumb})`;
  const thumb = unsafeCSS(t);
  const focus = unsafeCSS(selectors.focus ?? `${t}:focus-visible`);
  const hover = unsafeCSS(selectors.hover ?? `:host(:not([disabled]):not([readonly])) ${t}:hover`);
  const active = unsafeCSS(selectors.active ?? `${t}:active, :host([dragging]) ${t}`);
  return css`
    ${thumb} {
      position: relative;
      box-sizing: border-box;
      inline-size: var(--value-thumb-size);
      block-size: var(--value-thumb-size);
      border-radius: var(--value-thumb-radius);
      background-color: var(--value-thumb-bg);
      border: var(--value-thumb-ring-width) solid var(--value-thumb-ring-color);
      box-shadow: var(--value-thumb-shadow);
      transition:
        box-shadow var(--vu-duration-normal) var(--vu-ease-out-cubic),
        border-color var(--vu-duration-normal) var(--vu-ease-out-cubic),
        scale var(--vu-duration-fast) var(--vu-ease-out-cubic);
    }

    /* WCAG 2.5.8: hit box never smaller than --vu-target-min, centred on the visual. */
    ${thumb}::before {
      content: "";
      position: absolute;
      inset: 50% auto auto 50%;
      inline-size: max(100%, var(--vu-target-min));
      block-size: max(100%, var(--vu-target-min));
      translate: -50% -50%;
      border-radius: inherit;
    }

    @media (hover: hover) {
      ${hover} {
        box-shadow: var(--value-thumb-shadow), var(--value-thumb-hover-ring);
      }
    }

    ${focus} {
      box-shadow: var(--value-thumb-shadow), var(--value-thumb-focus-ring);
    }

    ${active} {
      scale: var(--value-thumb-press-scale);
    }

    :host([disabled]) ${thumb} {
      box-shadow: none;
      cursor: var(--vu-cursor-disabled, not-allowed);
    }

    @media (prefers-reduced-motion: reduce) {
      ${thumb} {
        transition-duration: var(--vu-duration-instant);
      }

      ${active} {
        scale: none;
      }
    }

    @media (forced-colors: active) {
      ${thumb} {
        border-color: ButtonText;
        background-color: ButtonFace;
      }

      ${focus} {
        outline: var(--vu-border-width-emphasis) solid Highlight;
        outline-offset: var(--vu-border-width-emphasis);
      }
    }
  `;
}

/**
 * Value label over a dragged thumb, for expressive motion only. It lies inside the visual thumb and
 * slides along it with `--value-p`, so it never reaches past the ends of the track.
 */
export function valueBubble(selectors: { bubble: string; active: string }): CSSResult {
  const bubble = unsafeCSS(`:is(${selectors.bubble})`);
  return css`
    ${bubble} {
      position: absolute;
      inset-block-end: calc(100% + var(--vu-space-1));
      inset-inline-start: calc(var(--value-p, 0) * 100%);
      padding: var(--vu-space-half) var(--vu-space-1-5);
      border-radius: var(--vu-radius-sm);
      background: var(--vu-color-foreground);
      color: var(--vu-color-background);
      font-size: var(--vu-font-size-xs);
      font-weight: var(--vu-font-weight-medium);
      font-variant-numeric: tabular-nums;
      line-height: var(--vu-line-height-snug);
      white-space: nowrap;
      unicode-bidi: plaintext;
      pointer-events: none;
      opacity: 0;
      /* Scaled to nothing, it also adds nothing to the scrollable area. */
      scale: 0;
      translate: calc(var(--vu-dir, 1) * var(--value-p, 0) * -100%) 50%;
      transform-origin: center bottom;
      transition:
        opacity var(--vu-duration-exit) var(--vu-ease-out-cubic),
        scale var(--vu-duration-exit) var(--vu-ease-out-cubic),
        translate var(--vu-duration-exit) var(--vu-ease-out-cubic);
    }
    ${unsafeCSS(selectors.active)} {
      opacity: var(--vu-motion-amount, 0);
      scale: var(--vu-motion-amount, 0);
      translate: calc(var(--vu-dir, 1) * var(--value-p, 0) * -100%) 0;
      transition:
        opacity var(--vu-duration-fast) var(--vu-ease-out-cubic),
        scale var(--vu-duration-normal) var(--vu-ease-pop);
    }
    @media (prefers-reduced-motion: reduce) {
      ${bubble},
      ${unsafeCSS(selectors.active)} {
        transition-duration: var(--vu-duration-instant);
      }
    }
  `;
}

export interface ValueGeometrySelectors {
  /**
   * Full-track layer (`position: absolute; inset: 0`) that carries one thumb. It translates by
   * the native thumb centre; put the visual thumb inside at the inline start.
   */
  rail?: string;
  /** Single-value fill layer (full track width, clipped by the track's `overflow: hidden`). */
  fill?: string;
  /** Range fill: outer clip layer, ends at `--value-p`. */
  rangeClip?: string;
  /** Range fill: inner layer inside `rangeClip`, starts at `--value-p-start`. */
  rangeFill?: string;
  /** Add a fast translate transition when the host is not `[dragging]` (keyboard / click seek). */
  animate?: boolean;
}

/**
 * Native-thumb geometry from `--value-p` (0..1, the value or range end), `--value-p-start`
 * (range start) and `--value-thumb-w` (the native thumb's inline size; defaults to
 * `--value-thumb-size`). Requires `directionHost` for `--vu-dir` (RTL ranges run right-to-left).
 * Horizontal tracks only. The track must clip (`overflow: hidden`) for fills.
 */
export function valueThumbGeometry(selectors: ValueGeometrySelectors): CSSResult {
  const centre =
    "(var(--value-thumb-w, var(--value-thumb-size)) / 2 + var(--value-p, 0) * (100% - var(--value-thumb-w, var(--value-thumb-size))))";
  const startCentre =
    "(var(--value-thumb-w, var(--value-thumb-size)) / 2 + var(--value-p-start, 0) * (100% - var(--value-thumb-w, var(--value-thumb-size))))";
  const layer = css`
    position: absolute;
    inset: 0;
    pointer-events: none;
  `;
  const rail = selectors.rail
    ? css`
        ${unsafeCSS(`:is(${selectors.rail})`)} {
          ${layer}
          display: flex;
          align-items: center;
          translate: calc(var(--vu-dir, 1) * ${unsafeCSS(centre)}) 0;
        }

        /* The thumb is a flex item whose centre sits on the rail origin. */
        ${unsafeCSS(`:is(${selectors.rail})`)} > * {
          flex: none;
          margin-inline-start: calc(var(--value-thumb-size) / -2);
        }
      `
    : css``;
  const fill = selectors.fill
    ? css`
        ${unsafeCSS(`:is(${selectors.fill})`)} {
          ${layer}
          translate: calc(var(--vu-dir, 1) * (-100% + ${unsafeCSS(centre)})) 0;
        }
      `
    : css``;
  const range =
    selectors.rangeClip && selectors.rangeFill
      ? css`
          ${unsafeCSS(`:is(${selectors.rangeClip})`)} {
            ${layer}
            overflow: hidden;
            translate: calc(var(--vu-dir, 1) * (-100% + ${unsafeCSS(centre)})) 0;
          }

          ${unsafeCSS(`:is(${selectors.rangeClip}) > :is(${selectors.rangeFill})`)} {
            ${layer}
            translate: calc(var(--vu-dir, 1) * (100% - ${unsafeCSS(centre)} + ${unsafeCSS(startCentre)}))
              0;
          }
        `
      : css``;
  const layers = [selectors.rail, selectors.fill, selectors.rangeClip, selectors.rangeFill]
    .filter((s): s is string => Boolean(s))
    .join(", ");
  const idleLayers = unsafeCSS(`:host(:not([dragging])) :is(${layers})`);
  const animated =
    selectors.animate && layers
      ? css`
          ${idleLayers} {
            transition: translate var(--vu-duration-fast) var(--vu-ease-out-cubic);
          }

          @media (prefers-reduced-motion: reduce) {
            ${idleLayers} {
              transition-duration: var(--vu-duration-instant);
            }
          }
        `
      : css``;
  return css`
    ${rail}
    ${fill}
    ${range}
    ${animated}
  `;
}

/** Value → 0..1 fraction, clamped; `min === max` maps to 0. */
export function valueFraction(value: number, min: number, max: number): number {
  if (!Number.isFinite(value) || !Number.isFinite(min) || !Number.isFinite(max) || max === min) {
    return 0;
  }
  const p = (value - min) / (max - min);
  return Math.min(1, Math.max(0, p));
}

/** Native thumb centre in px from the track's inline start: `tw/2 + p * (W - tw)`. */
export function nativeThumbCenterPx(fraction: number, trackPx: number, thumbPx: number): number {
  const p = Math.min(1, Math.max(0, fraction));
  const travel = Math.max(0, trackPx - thumbPx);
  return thumbPx / 2 + p * travel;
}

/**
 * Inverse of {@link nativeThumbCenterPx} for track seek: pointer x → 0..1 fraction.
 * `rect` is the track's client rect; `dir` is `-1` in RTL.
 */
export function fractionFromPointer(
  clientX: number,
  rect: Pick<DOMRect, "left" | "width">,
  thumbPx: number,
  dir: 1 | -1 = 1,
): number {
  const travel = rect.width - thumbPx;
  if (travel <= 0) return 0;
  const fromLeft = clientX - rect.left - thumbPx / 2;
  const p = dir === -1 ? 1 - fromLeft / travel : fromLeft / travel;
  return Math.min(1, Math.max(0, p));
}

/** Style vars for `styleMap`: `--value-p` (and `--value-p-start` for ranges). */
export function valueThumbVars(fraction: number, startFraction?: number): Record<string, string> {
  const clamp = (n: number) => String(Math.min(1, Math.max(0, Number.isFinite(n) ? n : 0)));
  const vars: Record<string, string> = { "--value-p": clamp(fraction) };
  if (startFraction !== undefined) vars["--value-p-start"] = clamp(startFraction);
  return vars;
}
