import { render } from "lit";
import { drawMark, renderDrawnMark } from "../../internals/styles/drawn-mark.css.js";
import { captureKeyed, glideKeyed } from "../../internals/utils/keyed-glide.js";
import {
  bindAnimationFinish,
  readMotionDurationMs,
  readMotionEasing,
} from "../../internals/utils/motion.js";

const GHOST = "data-fixed-ghost";

/** Takes away copies of fixed problems that are still shown. */
export function dropFixedCopies(root: ParentNode | undefined): void {
  for (const copy of root?.querySelectorAll(`[${GHOST}]`) ?? []) copy.remove();
}

/** A copy of what goes away, laid over its place, with a tick instead of the severity. */
function fixedCopy(base: HTMLElement, el: HTMLElement): HTMLElement {
  const [from, to] = [base.getBoundingClientRect(), el.getBoundingClientRect()];
  const copy = el.cloneNode(true) as HTMLElement;
  for (const part of [copy, ...copy.querySelectorAll("[data-key]")]) {
    part.removeAttribute("data-key");
  }
  copy.setAttribute(GHOST, "");
  copy.setAttribute("aria-hidden", "true");
  copy.inert = true;
  Object.assign(copy.style, {
    position: "absolute",
    left: `${to.left - from.left}px`,
    top: `${to.top - from.top}px`,
    width: `${to.width}px`,
    boxSizing: "border-box",
    listStyle: "none",
    pointerEvents: "none",
  });
  for (const icon of copy.querySelectorAll(".sev")) {
    const mark = copy.ownerDocument.createElement("span");
    mark.className = "fixed-mark";
    render(renderDrawnMark("check", true), mark);
    icon.replaceWith(mark);
  }
  return copy;
}

/**
 * Call before problems leave the list and the returned function after it: the rows below close the
 * gap. A problem in `fixed` first shows a tick in its old place. The list itself is final at once.
 */
export function captureLeaving(
  root: ParentNode,
  fixed: ReadonlySet<string>,
  groupStays: (file: string) => boolean,
): (() => void) | null {
  const base = root.querySelector<HTMLElement>('[part="base"]');
  const before = captureKeyed(root);
  if (!base || !before) return null;
  dropFixedCopies(root);
  const leaving = new Set(
    [...root.querySelectorAll<HTMLElement>('[part="problem"]')]
      .filter((row) => fixed.has(row.dataset["key"]!))
      .map((row) => {
        const group = row.closest<HTMLElement>('[part="group"]')!;
        return groupStays(group.dataset["file"]!) ? row : group;
      }),
  );
  const copies = [...leaving]
    .filter((el) => typeof el.animate === "function")
    .map((el) => fixedCopy(base, el));

  return () => {
    const hold = copies.length ? readMotionDurationMs(base, "moment") : 0;
    const duration = readMotionDurationMs(base, "exit");
    /* The rows set off once the copy is nearly gone, so the two are not read through each other. */
    glideKeyed(root, before, hold && hold + duration / 2);
    for (const copy of copies) {
      base.append(copy);
      drawMark(copy);
      const leave = copy.animate([{ opacity: 1 }, { opacity: 0 }], {
        delay: hold,
        duration,
        easing: readMotionEasing(base, "exit"),
        fill: "forwards",
      });
      bindAnimationFinish(leave, hold + duration, () => copy.remove());
    }
    const empty = copies.length ? root.querySelector<HTMLElement>(".empty") : null;
    empty?.animate([{ opacity: 0 }, {}], {
      delay: hold,
      duration: readMotionDurationMs(base, "normal"),
      easing: readMotionEasing(base, "enter"),
      fill: "backwards",
    });
  };
}
