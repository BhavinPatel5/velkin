import { drawMark } from "../../internals/styles/drawn-mark.css.js";
import {
  bindAnimationFinish,
  prefersReducedMotion,
  readExitDurationMs,
  readMotionDurationMs,
  readMotionEasing,
} from "../../internals/utils/motion.js";

const CHECK = '[part="check"]';
const LEAVING = "[data-leaving]";

/** The tick without any room of its own: it gives back the gap beside it as well. */
function closedFrame(check: HTMLElement): Keyframe {
  const parent = check.parentElement;
  const gap = parent ? Number.parseFloat(getComputedStyle(parent).columnGap) || 0 : 0;
  return { inlineSize: "0px", marginInlineEnd: `${-gap}px`, opacity: 0, overflow: "clip" };
}

/**
 * Call before a press changes `selected`, then call the result after the render: the tick draws while
 * the chip grows to fit it, and closes faster when it goes.
 */
export function captureChipCheck(root: ParentNode): () => void {
  const old = root.querySelector<HTMLElement>(CHECK);
  const width = old?.getBoundingClientRect().width ?? 0;
  return () => {
    const leaving = root.querySelector<HTMLElement>(LEAVING);
    const from = leaving?.getBoundingClientRect().width ?? 0;
    leaving?.remove();
    const check = root.querySelector<HTMLElement>(CHECK);
    if (check && !old) {
      drawMark(check);
      if (typeof check.animate !== "function" || prefersReducedMotion()) return;
      const closed = closedFrame(check);
      check.animate(
        [from ? { ...closed, inlineSize: `${from}px` } : closed, { overflow: "clip" }],
        {
          duration: readMotionDurationMs(check, "normal"),
          easing: readMotionEasing(check, "enter"),
        },
      );
      return;
    }
    if (check || !old || !width) return;
    const control = root.querySelector<HTMLElement>('[part="control"]');
    if (!control || typeof control.animate !== "function" || prefersReducedMotion()) return;
    const copy = old.cloneNode(true) as HTMLElement;
    copy.removeAttribute("part");
    copy.setAttribute("data-leaving", "");
    copy.setAttribute("aria-hidden", "true");
    control.prepend(copy);
    const duration = readExitDurationMs(control);
    const animation = copy.animate(
      [{ inlineSize: `${width}px`, overflow: "clip" }, closedFrame(copy)],
      { duration, easing: readMotionEasing(control, "exit"), fill: "forwards" },
    );
    bindAnimationFinish(animation, duration, () => copy.remove());
  };
}
