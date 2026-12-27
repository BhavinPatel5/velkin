import { glideMark } from "../../internals/utils/mark-glide.js";
import {
  prefersReducedMotion,
  readMotionDurationMs,
  readMotionEasing,
} from "../../internals/utils/motion.js";

const PREVIEW_ID = "vu-preview";

function cancelPreview(el: Element): void {
  for (const a of el.getAnimations?.() ?? []) if (a.id === PREVIEW_ID) a.cancel();
}

/** Where the loading bar is now; the returned function fills the line from there. */
export function captureLoadingBar(bar: HTMLElement): (() => void) | null {
  if (typeof bar.animate !== "function" || prefersReducedMotion()) return null;
  const { translate, scale } = getComputedStyle(bar);
  return () => {
    cancelPreview(bar);
    bar.animate([{ translate, scale }, {}], {
      id: PREVIEW_ID,
      duration: readMotionDurationMs(bar, "normal"),
      easing: readMotionEasing(bar, "interactive"),
    });
  };
}

/**
 * Glides an empty sheet from the old width to the new one. The page itself takes its new size in
 * one step, so it is laid out once and stays sharp; a wider page is uncovered along the sheet.
 */
export function captureScreen(viewport: HTMLElement, screen: HTMLElement): () => void {
  const running = viewport.querySelector(":scope > [data-mark-glide]");
  const from = (running ?? screen).getBoundingClientRect();
  return () => {
    cancelPreview(screen);
    const to = screen.getBoundingClientRect();
    const land = () => viewport.removeAttribute("data-gliding");
    const moves = Math.abs(from.width - to.width) >= 1;
    if (!moves || !glideMark(viewport, "sheet", from, to, land)) {
      running?.remove();
      land();
      return;
    }
    viewport.setAttribute("data-gliding", "");
    const beyond = [
      from.top - to.top,
      to.right - from.right,
      to.bottom - from.bottom,
      from.left - to.left,
    ].map((px) => `${Math.max(0, px)}px`);
    screen.animate([{ clipPath: `inset(${beyond.join(" ")})` }, { clipPath: "inset(0px)" }], {
      id: PREVIEW_ID,
      duration: readMotionDurationMs(viewport, "normal"),
      easing: readMotionEasing(viewport, "interactive"),
    });
  };
}
