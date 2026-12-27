import { readEnterDurationMs, readMotionEasing } from "./motion.js";

const ZOOM_ID = "vu-zoom";

/** True while `view` is still zooming in or out. */
export function isZooming(view: Element): boolean {
  return (view.getAnimations?.() ?? []).some((a) => a.id === ZOOM_ID);
}

/**
 * A view that takes the place of a wider or closer one: `in` grows out of the place that was
 * chosen, `out` draws back to it. Without a place it does so from its middle.
 */
export function zoomView(
  view: HTMLElement,
  direction: "in" | "out",
  place: DOMRect | null | undefined,
): void {
  const duration = readEnterDurationMs(view, "normal");
  if (duration <= 0 || typeof view.animate !== "function") return;
  for (const a of view.getAnimations?.() ?? []) if (a.id === ZOOM_ID) a.cancel();
  const box = view.getBoundingClientRect();
  const transformOrigin = place?.width
    ? `${place.left + place.width / 2 - box.left}px ${place.top + place.height / 2 - box.top}px`
    : "50% 50%";
  view.animate(
    [
      { opacity: 0, transform: `scale(${direction === "in" ? 0.94 : 1.04})`, transformOrigin },
      { opacity: 1, transform: "none", transformOrigin },
    ],
    { id: ZOOM_ID, duration, easing: readMotionEasing(view, "enter") },
  );
}
