import {
  bindAnimationFinish,
  readMotionDurationMs,
  readMotionEasing,
} from "../../internals/utils/motion.js";

const VIEW_ID = "vu-artifact-view";

function cancelView(el: Element): void {
  for (const a of el.getAnimations?.() ?? []) if (a.id === VIEW_ID) a.cancel();
}

/** The shown view has no box of its own (`display: contents`), so its content moves. */
const contentOf = (layer: Element) => [...layer.children] as HTMLElement[];

/** Fades `leaving` out over `entering`, which fades in; the old view stays where it was scrolled. */
export function crossFadeViews(
  body: HTMLElement,
  leaving: HTMLElement,
  entering: HTMLElement,
  scrollTop: number,
  onFinish: () => void,
): void {
  if (typeof leaving.animate !== "function") {
    onFinish();
    return;
  }
  const opacity = getComputedStyle(leaving).opacity;
  cancelView(leaving);
  cancelView(entering);
  leaving.style.setProperty("--artifact-scroll", `${body.scrollTop}px`);
  leaving.scrollTop = scrollTop;
  for (const el of contentOf(entering)) {
    cancelView(el);
    el.animate([{ opacity: 0 }, {}], {
      id: VIEW_ID,
      duration: readMotionDurationMs(body, "normal"),
      easing: readMotionEasing(body, "enter"),
    });
  }
  const duration = readMotionDurationMs(body, "exit");
  const leave = leaving.animate([{ opacity }, { opacity: 0 }], {
    id: VIEW_ID,
    duration,
    easing: readMotionEasing(body, "exit"),
    fill: "forwards",
  });
  bindAnimationFinish(leave, duration, onFinish);
}

/** A newer version comes in from the end of the line, an older one from its start. */
export function slideVersion(body: HTMLElement, layer: HTMLElement, direction: number): void {
  if (typeof body.animate !== "function") return;
  const timing = {
    id: VIEW_ID,
    duration: readMotionDurationMs(body, "normal"),
    easing: readMotionEasing(body, "enter"),
  };
  cancelView(body);
  /* No scrollbar for the way in. */
  body.animate([{ overflowX: "hidden" }, { overflowX: "hidden" }], timing);
  for (const el of contentOf(layer)) {
    cancelView(el);
    el.animate([{ opacity: 0, translate: `calc(${direction} * var(--vu-space-6))` }, {}], timing);
  }
}
