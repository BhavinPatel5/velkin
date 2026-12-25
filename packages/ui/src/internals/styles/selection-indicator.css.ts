import { css, unsafeCSS, type CSSResult } from "lit";
import { forcedColorsIndicator } from "./forced-colors.css.js";
import {
  motionDurationMs,
  prefersReducedMotion,
  readMotionDurationMs,
  readMotionEasing,
} from "../utils/motion.js";

/**
 * Sliding selection indicator for tab, navbar, menubar, segmented controls and steps:
 * one absolutely positioned element per track that moves with `translate` and sizes with
 * `scale` — never `width` / `left` (compositor-only, rule 29).
 *
 * Geometry is physical and measured in CSS px from the track's left padding edge:
 * - `--indicator-x`: length (e.g. `12px`), set from {@link measureSelectionIndicator};
 * - `--indicator-w`: unitless px count (e.g. `64`), so it can feed `scale`.
 * Physical on purpose: `offsetLeft` / client rects are physical, so RTL needs no sign flip.
 *
 * `scale` stretches the box, so corner radii stretch too. Underline (thin, square ends) and
 * dot (no scale) are exact with CSS transitions. The rounded **pill** never scales: it is sized
 * with a real `inline-size` and has no size transition in CSS; the host slides it with
 * {@link slidePillIndicator} (WAAPI translate + inline-size from its live box), so the capsule
 * keeps its true shape at every frame and when interrupted.
 */
export const selectionIndicatorTokens = css`
  :host {
    --selection-indicator-thickness: var(--vu-border-width-emphasis);
    --selection-indicator-dot-size: var(--vu-space-1-5);
    --selection-indicator-color: var(--vu-color-accent);
    --selection-indicator-radius: 0;
    /* Unitless px: the element's unscaled inline size. */
    --selection-indicator-base: 1;
    --selection-indicator-transition:
      translate var(--vu-duration-normal) var(--vu-ease-out-cubic),
      scale var(--vu-duration-normal) var(--vu-ease-out-cubic),
      opacity var(--vu-duration-fast) var(--vu-ease-out-cubic);
  }
`;

export type SelectionIndicatorShape = "underline" | "pill" | "dot";

/**
 * Indicator rules for `indicator` (static selector). The track must be `position: relative`
 * (and is the indicator's containing block). Add `data-instant` on the indicator for the first
 * placement and on resize so it jumps instead of sliding in from 0.
 */
export function selectionIndicator(
  indicator: string,
  shape: SelectionIndicatorShape = "underline",
): CSSResult {
  const i = unsafeCSS(`:is(${indicator})`);
  const shapeRules =
    shape === "dot"
      ? css`
          ${i} {
            inline-size: var(--selection-indicator-dot-size);
            block-size: var(--selection-indicator-dot-size);
            inset: auto auto 0 0;
            border-radius: var(--vu-radius-full);
            translate: calc(
                var(--indicator-x, 0px) + var(--indicator-w, 0) *
                  0.5px - var(--selection-indicator-dot-size) / 2
              )
              0;
          }
        `
      : shape === "pill"
        ? css`
            ${i} {
              inline-size: calc(var(--indicator-w, 0) * 1px);
              inset: 0 auto 0 0;
              border-radius: var(--selection-indicator-radius);
              translate: var(--indicator-x, 0px) 0;
              /* The slide runs in JS (slidePillIndicator); CSS only fades it in and out. */
              transition: opacity var(--vu-duration-fast) var(--vu-ease-out-cubic);
            }
          `
        : css`
            ${i} {
              inline-size: calc(var(--selection-indicator-base) * 1px);
              block-size: var(--selection-indicator-thickness);
              inset: auto auto 0 0;
              border-radius: var(--selection-indicator-radius);
              translate: var(--indicator-x, 0px) 0;
              scale: calc(var(--indicator-w, 0) / var(--selection-indicator-base)) 1;
            }
          `;
  return css`
    ${i} {
      position: absolute;
      box-sizing: border-box;
      pointer-events: none;
      transform-origin: 0 50%;
      background: var(--selection-indicator-color);
      opacity: var(--indicator-opacity, 1);
      transition: var(--selection-indicator-transition);
    }

    ${shapeRules}

    ${unsafeCSS(`:is(${indicator})[data-instant]`)} {
      transition: none;
    }

    @media (prefers-reduced-motion: reduce) {
      ${i} {
        transition-duration: var(--vu-duration-instant);
      }
    }

    ${forcedColorsIndicator(indicator)}
  `;
}

export interface SelectionIndicatorGeometry {
  /** Physical px from the track's left padding edge (scroll-aware). */
  x: number;
  /** Item width in px. */
  w: number;
}

/**
 * Measures `item` inside `track` (the indicator's containing block). Includes the track's
 * scroll offset so the indicator scrolls with its item.
 */
export function measureSelectionIndicator(
  track: Element,
  item: Element,
): SelectionIndicatorGeometry {
  const t = track.getBoundingClientRect();
  const r = item.getBoundingClientRect();
  return {
    x: r.left - t.left - track.clientLeft + track.scrollLeft,
    w: r.width,
  };
}

/** The indicator's live visual box in the same coordinates as {@link measureSelectionIndicator}
 * (reads the in-flight position while a slide is running). `null` when it is not laid out. */
export function liveIndicatorBox(
  track: Element,
  indicator: Element,
): SelectionIndicatorGeometry | null {
  const r = indicator.getBoundingClientRect();
  if (r.width <= 0 || r.height <= 0) return null;
  const t = track.getBoundingClientRect();
  return { x: r.left - t.left - track.clientLeft + track.scrollLeft, w: r.width };
}

/**
 * Slides a pill indicator from `from` (its live box) to `to` with WAAPI on translate and
 * inline-size. The resting geometry must already be written to the vars; the animation only
 * covers the travel. Skipped under reduced motion or when nothing moves.
 */
export function slidePillIndicator(
  indicator: HTMLElement,
  from: SelectionIndicatorGeometry,
  to: SelectionIndicatorGeometry,
): Animation | null {
  if (typeof indicator.animate !== "function" || prefersReducedMotion()) return null;
  if (Math.abs(from.x - to.x) < 0.5 && Math.abs(from.w - to.w) < 0.5) return null;
  return indicator.animate(
    [
      { translate: `${from.x}px 0`, inlineSize: `${from.w}px` },
      { translate: `${to.x}px 0`, inlineSize: `${to.w}px` },
    ],
    {
      duration: motionDurationMs(readMotionDurationMs(indicator, "normal")),
      easing: readMotionEasing(indicator, "interactive"),
    },
  );
}

/**
 * Writes indicator vars for `geometry` and, for pills, slides from the live box. Shared by
 * navbar and menubar so both tracks move identically.
 */
export function placeSelectionIndicator(
  track: HTMLElement,
  indicator: HTMLElement,
  geometry: SelectionIndicatorGeometry | null,
  options: { instant: boolean; pill: boolean },
): void {
  const from =
    options.pill && !options.instant && geometry ? liveIndicatorBox(track, indicator) : null;
  if (options.pill) for (const a of indicator.getAnimations?.() ?? []) a.cancel();
  if (options.instant) indicator.setAttribute("data-instant", "");
  for (const [name, value] of Object.entries(selectionIndicatorVars(geometry))) {
    indicator.style.setProperty(name, value);
  }
  if (from && geometry) slidePillIndicator(indicator, from, geometry);
  if (!options.instant) {
    indicator.removeAttribute("data-instant");
  } else if (typeof requestAnimationFrame === "function") {
    /* Let the jump paint once without a transition, then re-enable sliding. */
    requestAnimationFrame(() => indicator.removeAttribute("data-instant"));
  } else {
    indicator.removeAttribute("data-instant");
  }
}

/** `styleMap`-ready vars; `null` hides the indicator (no selection). */
export function selectionIndicatorVars(
  geometry: SelectionIndicatorGeometry | null,
): Record<string, string> {
  if (!geometry) return { "--indicator-opacity": "0" };
  const round = (n: number) => Math.round(n * 100) / 100;
  return {
    "--indicator-x": `${round(geometry.x)}px`,
    "--indicator-w": String(round(Math.max(0, geometry.w))),
    "--indicator-opacity": "1",
  };
}
