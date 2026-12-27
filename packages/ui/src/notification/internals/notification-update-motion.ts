import { captureSwap } from "../../internals/utils/content-swap.js";
import { drawIn } from "../../internals/utils/draw-in.js";
import {
  bindAnimationFinish,
  isExpressiveMotion,
  readExitDurationMs,
  readMotionDurationMs,
  readMotionEasing,
} from "../../internals/utils/motion.js";
import type { VuNotificationItem } from "../notification.types.js";
import { queryNotificationItem } from "./notification-dom.js";

const RESHAPE_ID = "vu-toast-reshape";
const GHOST_ATTR = "data-copy-ghost";

const text = (item: VuNotificationItem) => [item.title, item.message, item.actionLabel].join("\n");
const mark = (item: VuNotificationItem) => [item.state, item.color, item.icon].join("\n");

function animate(el: HTMLElement, frames: Keyframe[], duration: number, easing: string) {
  return el.animate(frames, { id: RESHAPE_ID, duration, easing });
}

function cancelReshape(el: Element | null | undefined): void {
  for (const a of el?.getAnimations?.() ?? []) if (a.id === RESHAPE_ID) a.cancel();
}

/** Lays a copy of the old text over the new one and fades it out. */
function fadeOutCopy(el: HTMLElement, ghost: HTMLElement): void {
  for (const old of el.querySelectorAll(`[${GHOST_ATTR}]`)) old.remove();
  el.append(ghost);
  const duration = readExitDurationMs(el);
  const leaving = ghost.animate([{}, { opacity: 0 }], {
    duration,
    easing: readMotionEasing(el, "exit"),
    fill: "forwards",
  });
  bindAnimationFinish(leaving, duration, () => ghost.remove());
}

function copyGhost(copy: HTMLElement): HTMLElement {
  const ghost = copy.cloneNode(true) as HTMLElement;
  ghost.setAttribute(GHOST_ATTR, "");
  ghost.setAttribute("aria-hidden", "true");
  ghost.inert = true;
  Object.assign(ghost.style, {
    position: "absolute",
    left: `${copy.offsetLeft}px`,
    top: `${copy.offsetTop}px`,
    width: `${copy.offsetWidth}px`,
    boxSizing: "border-box",
    pointerEvents: "none",
  });
  return ghost;
}

/**
 * Measures toasts that keep their id but change (`updateNotification`, a promise that settles).
 * Call it before the update and the returned function after it: icon, text and height then change
 * as one movement inside the same toast. Expressive themes only; `null` when nothing changes shape.
 */
export function captureToastUpdate(
  host: HTMLElement,
  root: ShadowRoot | null,
  before: readonly VuNotificationItem[],
  after: readonly VuNotificationItem[],
): (() => void) | null {
  if (before.length !== after.length || before.some((item, i) => item.id !== after[i]!.id)) {
    return null;
  }
  const changed = after.filter((item, i) => item !== before[i] && !item.removing);
  if (!changed.length || !isExpressiveMotion(host)) return null;
  const plays = changed.flatMap((item) => {
    const el = queryNotificationItem(root, item.id);
    const old = before.find((b) => b.id === item.id)!;
    if (typeof el?.animate !== "function") return [];
    const height = el.offsetHeight;
    const copy = el.querySelector<HTMLElement>('[part="copy"]');
    const ghost = copy && text(old) !== text(item) ? copyGhost(copy) : null;
    const box = el.querySelector<HTMLElement>(".status");
    const swap = box && mark(old) !== mark(item) ? captureSwap(box) : null;
    return () => {
      const easing = readMotionEasing(host, "enter");
      const duration = readMotionDurationMs(host, "slow");
      cancelReshape(el);
      const to = el.offsetHeight;
      if (Math.abs(to - height) >= 1) {
        /* Clips the new text while the toast is still short. */
        const frame = (px: number): Keyframe => ({ blockSize: `${px}px`, overflow: "hidden" });
        animate(el, [frame(height), frame(to)], duration, easing);
      }
      const next = el.querySelector<HTMLElement>('[part="copy"]');
      if (ghost && next) {
        fadeOutCopy(el, ghost);
        cancelReshape(next);
        animate(next, [{ opacity: 0 }, {}], readMotionDurationMs(host, "normal"), easing);
      }
      const icon = el.querySelector<HTMLElement>('.status > [part="icon"]');
      if (icon && mark(old) !== mark(item)) {
        if (swap && icon.isConnected) swap();
        drawIn(icon);
      }
    };
  });
  return plays.length ? () => plays.forEach((play) => play()) : null;
}

/** The status icon of a toast that has just come in draws while the toast fades in. */
export function drawToastIcon(host: HTMLElement, root: ShadowRoot | null, id: number): void {
  const icon = queryNotificationItem(root, id)?.querySelector<HTMLElement>('[part="icon"]');
  if (icon && isExpressiveMotion(host)) drawIn(icon, readMotionDurationMs(host, "fast"));
}
