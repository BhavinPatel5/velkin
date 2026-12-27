import { prefersReducedMotion, readMotionDurationMs, readMotionEasing } from "./motion.js";

const DRAW_IN_ID = "vu-draw-in";

/**
 * Uncovers a filled icon from left to right, the way a pen draws a tick, while it grows into place.
 * For icons that are strokes use `renderDrawnMark`. Skipped under reduced motion.
 */
export function drawIn(el: HTMLElement, delayMs = 0): void {
  if (typeof el.animate !== "function" || prefersReducedMotion()) return;
  for (const a of el.getAnimations?.() ?? []) if (a.id === DRAW_IN_ID) a.cancel();
  el.animate(
    [
      { clipPath: "inset(-10% 100% -10% -10%)", scale: "0.7" },
      { clipPath: "inset(-10%)", scale: "1" },
    ],
    {
      id: DRAW_IN_ID,
      duration: readMotionDurationMs(el, "slow"),
      delay: delayMs,
      fill: "backwards",
      easing: readMotionEasing(el, "pop"),
    },
  );
}
