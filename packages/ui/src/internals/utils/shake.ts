import { playMoment } from "./moment.js";
import { readMotionEasing } from "./motion.js";

/** Sideways steps, as in a shaken head; each is smaller than the one before. */
const STEPS = ["-0.35em", "0.3em", "-0.2em", "0.1em"];

/** Shakes `el` once to say "not this one"; the reason belongs in text beside it. */
export function playShake(el: HTMLElement): void {
  const easing = readMotionEasing(el, "interactive");
  playMoment(el, [
    { transform: "none", easing },
    ...STEPS.map((x) => ({ transform: `translateX(${x})`, easing })),
    { transform: "none" },
  ]);
}
