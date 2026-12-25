/** Autoscroll helpers for `<vu-chat>` message logs. */

/** True when the scroller is within `thresholdPx` of the end (bottom). */
export function isNearScrollEnd(el: HTMLElement, thresholdPx = 64): boolean {
  const remaining = el.scrollHeight - el.scrollTop - el.clientHeight;
  return remaining <= thresholdPx;
}

/** Scroll an element to its end (bottom); `instant` skips the CSS smooth scrolling. */
export function scrollElementToEnd(el: HTMLElement, instant = false): void {
  if (!instant) {
    el.scrollTop = el.scrollHeight;
    return;
  }
  const behavior = el.style.scrollBehavior;
  el.style.scrollBehavior = "auto";
  el.scrollTop = el.scrollHeight;
  el.style.scrollBehavior = behavior;
}
