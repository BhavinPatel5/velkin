import { playMoment } from "./moment.js";
import { readMotionDurationMs, readMotionEasing } from "./motion.js";

/** A small part that the user has just added grows into place; overshoots in expressive motion. */
export function popIn(el: HTMLElement, from = 0.5): void {
  playMoment(
    el,
    [
      { transform: `scale(${from})`, opacity: 0, easing: readMotionEasing(el, "pop") },
      { transform: "none", opacity: 1 },
    ],
    { durationMs: readMotionDurationMs(el, "slow") },
  );
}
