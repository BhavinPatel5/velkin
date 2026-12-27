import {
  isExpressiveMotion,
  readMotionDurationMs,
  readMotionEasing,
} from "../../internals/utils/motion.js";
import { popIn } from "../../internals/utils/pop-in.js";

/** A pressed key lands in the display: the new dot pops, the new character rises into place. */
export function playEntry(root: ParentNode): void {
  const dot = [...root.querySelectorAll<HTMLElement>(".dot.filled")].at(-1);
  const el = dot ?? root.querySelector<HTMLElement>(".amount-value .last");
  if (!el || !isExpressiveMotion(el)) return;
  if (dot) return popIn(dot, 0.4);
  el.animate([{ opacity: 0, transform: "translateY(0.4em)" }, {}], {
    duration: readMotionDurationMs(el, "normal"),
    easing: readMotionEasing(el, "enter"),
  });
}
