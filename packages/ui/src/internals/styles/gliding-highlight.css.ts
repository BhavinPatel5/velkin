import { css, unsafeCSS, type CSSResult } from "lit";
import { prefersReducedMotion, readMotionDurationMs, readMotionEasing } from "../utils/motion.js";

const GLIDE_ID = "vu-glide";

/** Rules for the one highlight box of a menu or list; the track must be positioned. */
export function glidingHighlight(highlight: string): CSSResult {
  const h = unsafeCSS(`:is(${highlight})`);
  return css`
    ${h} {
      position: absolute;
      inset: 0 auto auto 0;
      inline-size: var(--glide-w, 0);
      block-size: var(--glide-h, 0);
      translate: var(--glide-x, 0) var(--glide-y, 0);
      opacity: var(--glide-opacity, 0);
      pointer-events: none;
      transition: opacity var(--vu-duration-fast) var(--vu-ease-out-cubic);
    }
    /* The glide itself is skipped in JS; only the fade is left, and it is instant. */
    @media (prefers-reduced-motion: reduce) {
      ${h} {
        transition-duration: var(--vu-duration-instant);
      }
    }
  `;
}

type Box = { x: number; y: number; w: number; h: number };

/* Layout pixels: a panel that is still opening may be drawn at another scale. */
function measure(track: HTMLElement, el: Element): Box {
  const t = track.getBoundingClientRect();
  const r = el.getBoundingClientRect();
  const scale = t.width / track.offsetWidth || 1;
  return {
    x: (r.left - t.left) / scale - track.clientLeft + track.scrollLeft,
    y: (r.top - t.top) / scale - track.clientTop + track.scrollTop,
    w: r.width / scale,
    h: r.height / scale,
  };
}

const frame = (b: Box): Keyframe => ({
  translate: `${b.x}px ${b.y}px`,
  inlineSize: `${b.w}px`,
  blockSize: `${b.h}px`,
});

/**
 * Moves the highlight to `item` (null fades it out where it is). It glides from its live box,
 * except when it was hidden or `instant` is set: keyboard movement must pass `instant`.
 */
export function placeGlidingHighlight(
  track: HTMLElement,
  highlight: HTMLElement,
  item: Element | null,
  options: { instant?: boolean } = {},
): void {
  const set = (name: string, value: string) =>
    highlight.style.setProperty(`--glide-${name}`, value);
  if (!item) return set("opacity", "0");
  const hidden = highlight.style.getPropertyValue("--glide-opacity") !== "1";
  const from = measure(track, highlight);
  const to = measure(track, item);
  for (const a of highlight.getAnimations?.() ?? []) if (a.id === GLIDE_ID) a.cancel();
  set("x", `${to.x}px`);
  set("y", `${to.y}px`);
  set("w", `${to.w}px`);
  set("h", `${to.h}px`);
  set("opacity", "1");
  if (hidden || options.instant || prefersReducedMotion() || !highlight.animate) return;
  highlight.animate([frame(from), frame(to)], {
    id: GLIDE_ID,
    duration: readMotionDurationMs(highlight, "fast"),
    easing: readMotionEasing(highlight, "interactive"),
  });
}
