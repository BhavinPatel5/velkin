import {
  bindAnimationFinish,
  prefersReducedMotion,
  readExitDurationMs,
  readMotionDurationMs,
  readMotionEasing,
} from "./motion.js";

const SWAP_ID = "vu-swap";
const GHOST_ATTR = "data-swap-ghost";
const HIDDEN_SCALE = 0.7;

export interface ContentSwapOptions {
  /** Also glide the box from its old to its new width. Small parts only. Default `false`. */
  width?: boolean;
}

function dropSwap(box: HTMLElement): void {
  for (const el of box.querySelectorAll(`:scope > [${GHOST_ATTR}]`)) el.remove();
  for (const el of [box, ...box.children]) {
    for (const a of el.getAnimations?.() ?? []) if (a.id === SWAP_ID) a.cancel();
  }
}

/**
 * Changes the content of `box` (a positioned element whose content is one child element) as one
 * movement: the old content shrinks out while the new one grows in. Call it before the change and
 * call the returned function after it. Mid-swap repeats start from the live look. Reduced motion
 * keeps the change instant.
 *
 * ```ts
 * const play = captureSwap(box);
 * box.replaceChildren(next);
 * play();
 * ```
 */
export function captureSwap(box: HTMLElement, options: ContentSwapOptions = {}): () => void {
  const current = box.querySelector<HTMLElement | SVGElement>(`:scope > :not([${GHOST_ATTR}])`);
  if (!current || typeof box.animate !== "function" || prefersReducedMotion()) return () => {};
  const style = getComputedStyle(current);
  const live: Keyframe = {
    opacity: style.opacity || "1",
    scale: style.scale && style.scale !== "none" ? style.scale : "1",
  };
  const from = box.getBoundingClientRect().width;
  const ghost = box.ownerDocument.createElement("span");
  ghost.setAttribute(GHOST_ATTR, "");
  ghost.setAttribute("aria-hidden", "true");
  Object.assign(ghost.style, {
    position: "absolute",
    inset: "0",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    pointerEvents: "none",
  });
  ghost.append(current.cloneNode(true));

  return () => {
    dropSwap(box);
    const next = box.firstElementChild;
    const enter = readMotionDurationMs(box, "normal");
    if (next) {
      next.animate([{ opacity: 0, scale: String(HIDDEN_SCALE) }, {}], {
        id: SWAP_ID,
        duration: enter,
        easing: readMotionEasing(box, "pop"),
      });
    }
    const to = box.getBoundingClientRect().width;
    if (options.width && Math.abs(from - to) >= 0.5) {
      box.animate([{ inlineSize: `${from}px` }, { inlineSize: `${to}px` }], {
        id: SWAP_ID,
        duration: enter,
        easing: readMotionEasing(box, "enter"),
      });
    }
    box.append(ghost);
    const exit = readExitDurationMs(box);
    const leaving = ghost.animate([live, { opacity: 0, scale: String(HIDDEN_SCALE) }], {
      duration: exit,
      easing: readMotionEasing(box, "exit"),
      fill: "forwards",
    });
    bindAnimationFinish(leaving, exit, () => ghost.remove());
  };
}
