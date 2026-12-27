import { prefersReducedMotion, readMotionDurationMs, readMotionEasing } from "./motion.js";

const ID = "vu-thumb-glide";

/**
 * Call before a press moves the thumb, and the result once the new place is rendered: the thumb
 * then slides there. A drag that follows is not held back: only the remaining offset runs out.
 * `mirrored` is for a track that is flipped with `scale: -1 1`.
 */
export function captureThumb(thumb: HTMLElement | null | undefined, mirrored = false): () => void {
  if (!thumb || prefersReducedMotion() || typeof thumb.animate !== "function") return () => {};
  const from = thumb.getBoundingClientRect();
  return () => {
    for (const a of thumb.getAnimations?.() ?? []) if (a.id === ID) a.cancel();
    const to = thumb.getBoundingClientRect();
    const x = (from.left + from.width / 2 - to.left - to.width / 2) * (mirrored ? -1 : 1);
    const y = from.top + from.height / 2 - to.top - to.height / 2;
    if (Math.hypot(x, y) < 1) return;
    thumb.animate([{ transform: `translate(${x}px, ${y}px)` }, { transform: "none" }], {
      id: ID,
      duration: readMotionDurationMs(thumb, "fast"),
      easing: readMotionEasing(thumb, "interactive"),
    });
  };
}
