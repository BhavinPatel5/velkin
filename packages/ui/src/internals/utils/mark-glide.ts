import {
  bindAnimationFinish,
  prefersReducedMotion,
  readMotionDurationMs,
  readMotionEasing,
} from "./motion.js";

const ATTR = "data-mark-glide";

/**
 * Sends a copy of a selection mark from one member's box to another's when each member paints its
 * own mark. `className` styles the copy in the track's shadow root; the track must be positioned.
 * A second call goes on from where the copy is. Returns false when nothing moves.
 */
export function glideMark(
  track: HTMLElement,
  className: string,
  from: DOMRect,
  to: DOMRect,
  onFinish?: () => void,
): boolean {
  const running = track.querySelector(`:scope > [${ATTR}]`);
  const start = running?.getBoundingClientRect() ?? from;
  running?.remove();
  if (prefersReducedMotion() || typeof track.animate !== "function") return false;
  const origin = track.getBoundingClientRect();
  const frame = (r: DOMRect): Keyframe => ({
    translate: `${r.left - origin.left - track.clientLeft + track.scrollLeft}px ${
      r.top - origin.top - track.clientTop + track.scrollTop
    }px`,
    inlineSize: `${r.width}px`,
    blockSize: `${r.height}px`,
  });
  const copy = track.ownerDocument.createElement("span");
  copy.setAttribute(ATTR, "");
  copy.setAttribute("aria-hidden", "true");
  copy.className = className;
  Object.assign(copy.style, {
    position: "absolute",
    inset: "0 auto auto 0",
    pointerEvents: "none",
  });
  /* First in the track, so positioned members paint over it. */
  track.prepend(copy);
  const duration = readMotionDurationMs(track, "normal");
  const animation = copy.animate([frame(start), frame(to)], {
    duration,
    easing: readMotionEasing(track, "interactive"),
    fill: "forwards",
  });
  bindAnimationFinish(animation, duration, () => {
    /* A newer glide has already replaced this copy. */
    if (!copy.isConnected) return;
    copy.remove();
    onFinish?.();
  });
  return true;
}
