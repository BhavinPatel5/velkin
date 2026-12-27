import {
  bindAnimationFinish,
  prefersReducedMotion,
  readMotionDurationMs,
  readMotionEasing,
} from "../../internals/utils/motion.js";

/** When the last ripple of a layer started, and on which side. */
const last = new WeakMap<Element, { at: number; side: string }>();

/**
 * One soft ripple from the side the playhead skipped to. A held arrow key skips many times a
 * second: its ripples follow each other at a readable pace instead of piling up.
 */
export function playSkipRipple(layer: HTMLElement | null, forward: boolean): void {
  if (!layer || typeof layer.animate !== "function" || prefersReducedMotion()) return;
  const side = forward ? "end" : "start";
  const now = performance.now();
  const previous = last.get(layer);
  if (previous?.side === side && now - previous.at < readMotionDurationMs(layer, "fast")) return;
  last.set(layer, { at: now, side });

  const ripple = layer.ownerDocument.createElement("span");
  ripple.dataset.side = side;
  layer.append(ripple);
  const duration = readMotionDurationMs(layer, "moment");
  const animation = ripple.animate(
    [
      { scale: "0.4", opacity: 0 },
      { opacity: 1, offset: 0.25 },
      { scale: "1", opacity: 0 },
    ],
    { duration, easing: readMotionEasing(layer, "interactive"), fill: "forwards" },
  );
  bindAnimationFinish(animation, duration, () => ripple.remove());
}
