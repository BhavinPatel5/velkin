import { prefersReducedMotion, readMotionDurationMs, readMotionEasing } from "./motion.js";

const GLIDE_ID = "vu-keyed-glide";

/** Longer lists change at once. */
export const MAX_GLIDE_ROWS = 50;

export type KeyedRects = ReadonlyMap<string, DOMRect>;

const keyed = (root: ParentNode) => [...root.querySelectorAll<HTMLElement>("[data-key]")];

/**
 * Where each `data-key` element is now, also halfway through a glide. For lists that render a row
 * again in another place (`flipChildren` needs the same element). `null` when nothing should move.
 */
export function captureKeyed(root: ParentNode): KeyedRects | null {
  const rows = keyed(root);
  if (!rows.length || rows.length > MAX_GLIDE_ROWS || prefersReducedMotion()) return null;
  return new Map(rows.map((el) => [el.dataset["key"]!, el.getBoundingClientRect()]));
}

/** Sends every element that moved from its place in `before`; `delayMs` holds it there first. */
export function glideKeyed(root: ParentNode, before: KeyedRects, delayMs = 0): HTMLElement[] {
  const rows = keyed(root).filter((el) => typeof el.animate === "function");
  for (const el of rows) {
    for (const a of el.getAnimations?.() ?? []) if (a.id === GLIDE_ID) a.cancel();
  }
  const moves = rows.flatMap((el) => {
    const from = before.get(el.dataset["key"]!);
    if (!from) return [];
    const to = el.getBoundingClientRect();
    const [x, y] = [from.left - to.left, from.top - to.top];
    return Math.hypot(x, y) < 0.5 ? [] : [{ el, x, y }];
  });
  for (const { el, x, y } of moves) {
    el.animate([{ translate: `${x}px ${y}px` }, { translate: "0px 0px" }], {
      id: GLIDE_ID,
      duration: readMotionDurationMs(el, "normal"),
      easing: readMotionEasing(el, "interactive"),
      delay: delayMs,
      fill: "backwards",
    });
  }
  return moves.map((move) => move.el);
}
