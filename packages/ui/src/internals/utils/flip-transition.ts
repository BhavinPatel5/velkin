import { prefersReducedMotion, readMotionDurationMs, readMotionEasing } from "./motion.js";

export type FlipTransitionOptions = {
  /** Duration in ms. Default: `--vu-duration-normal` (resolved on `root`). */
  durationMs?: number;
  /** CSS easing. Default: `--vu-ease-out-fluid` (resolved on `root`). */
  easing?: string;
};

/** Records viewport rects keyed by element identity before a DOM update. */
export function captureFlipRects(
  root: Element | DocumentFragment,
  selector: string,
  getKey: (el: Element) => string | null,
): Map<string, DOMRect> {
  const map = new Map<string, DOMRect>();
  root.querySelectorAll(selector).forEach((el) => {
    const key = getKey(el);
    if (key) map.set(key, el.getBoundingClientRect());
  });
  return map;
}

function tokenScope(root: Element | DocumentFragment): Element | null {
  if (root instanceof Element) return root;
  return root instanceof ShadowRoot ? root.host : null;
}

/**
 * Animates elements from a prior layout snapshot to their new positions (FLIP), keyed by a
 * stable id (survives re-created nodes). Transform only; skipped under reduced motion. For
 * identity-keyed lists prefer `flipLayout` / `flipChildren` / `flipRemove` (`flip-layout.ts`).
 */
export function applyFlipTransition(
  root: Element | DocumentFragment,
  selector: string,
  getKey: (el: Element) => string | null,
  before: Map<string, DOMRect>,
  options: FlipTransitionOptions = {},
): void {
  if (typeof window === "undefined" || before.size === 0 || prefersReducedMotion()) {
    return;
  }

  const scope = tokenScope(root);
  const duration = options.durationMs ?? readMotionDurationMs(scope, "normal");
  const easing = options.easing ?? readMotionEasing(scope, "enter");
  if (duration <= 0) return;

  root.querySelectorAll(selector).forEach((el) => {
    if (!(el instanceof HTMLElement)) return;

    const key = getKey(el);
    if (!key) return;

    const prev = before.get(key);
    if (!prev) return;

    const next = el.getBoundingClientRect();
    const dx = prev.left - next.left;
    const dy = prev.top - next.top;
    if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5) return;

    el.style.transition = "none";
    el.style.transform = `translate(${dx}px, ${dy}px)`;
    void el.offsetHeight;

    el.style.transition = `transform ${duration}ms ${easing}`;
    el.style.transform = "";

    const cleanup = (): void => {
      el.style.transition = "";
      el.style.transform = "";
      el.removeEventListener("transitionend", cleanup);
    };
    el.addEventListener("transitionend", cleanup);
  });
}
