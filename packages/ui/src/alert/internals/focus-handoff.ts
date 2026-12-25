import { collectFocusableIn } from "../../internals/utils/focus-trap.js";
import { getDeepActiveElement, isComposedWithin } from "../../internals/utils/focus.js";

/**
 * Called right before a self-removing host (`vu-alert`, `vu-chip`) detaches. When focus is
 * inside `host`, moves it to the next focusable after the host in composed tree order, else
 * the previous one, widening the search to outer shadow scopes when the host's own scope has
 * no other target. Returns the element that received focus, or `null` (focus not inside, or
 * no candidate).
 */
export function handOffFocusBeforeRemoval(host: HTMLElement): HTMLElement | null {
  const active = getDeepActiveElement(document);
  if (!active || !isComposedWithin(host, active)) return null;

  let anchor: HTMLElement = host;
  for (;;) {
    const root = anchor.getRootNode();
    const scope: ParentNode | null =
      root instanceof ShadowRoot ? root : (anchor.ownerDocument?.body ?? null);
    if (!scope) return null;
    const all = collectFocusableIn(scope);
    let first = -1;
    let last = -1;
    all.forEach((el, i) => {
      if (!isComposedWithin(anchor, el)) return;
      if (first < 0) first = i;
      last = i;
    });
    if (first >= 0) {
      const target = all[last + 1] ?? all[first - 1] ?? null;
      if (target) {
        target.focus();
        return target;
      }
    }
    if (!(root instanceof ShadowRoot) || !(root.host instanceof HTMLElement)) return null;
    anchor = root.host;
  }
}
