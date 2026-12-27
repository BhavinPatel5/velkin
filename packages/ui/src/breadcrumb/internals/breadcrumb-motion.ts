import {
  prefersReducedMotion,
  readMotionDurationMs,
  readMotionEasing,
} from "../../internals/utils/motion.js";

/**
 * Call before the trail opens, and the result once it is laid out: the hidden items come out of
 * the "more" button and the items after it make room.
 */
export function captureReveal(
  more: HTMLElement | null,
  hidden: HTMLElement[],
  after: HTMLElement[],
): () => void {
  if (!more || prefersReducedMotion() || typeof more.animate !== "function") return () => {};
  const from = more.getBoundingClientRect();
  const places = after.map((item) => item.getBoundingClientRect());
  return () => {
    const slide = (item: HTMLElement, x: number, y: number, start: Keyframe = {}) =>
      item.animate([{ ...start, translate: `${x}px ${y}px` }, { translate: "0px 0px" }], {
        duration: readMotionDurationMs(item, "normal"),
        easing: readMotionEasing(item, "enter"),
      });
    /* Read all places first: a running slide would move the next measurement. */
    const now = [...hidden, ...after].map((item) => item.getBoundingClientRect());
    const middle = (r: DOMRect) => r.left + r.width / 2;
    hidden.forEach((item, i) => {
      slide(item, middle(from) - middle(now[i]!), from.top - now[i]!.top, { opacity: 0 });
    });
    after.forEach((item, i) => {
      const to = now[hidden.length + i]!;
      slide(item, places[i]!.left - to.left, places[i]!.top - to.top);
    });
  };
}
