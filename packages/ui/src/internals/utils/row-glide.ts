import { flipLayout } from "./flip-layout.js";
import { prefersReducedMotion } from "./motion.js";
import { staggerEnter } from "./stagger.js";

/** Longer lists change at once. */
export const MAX_GLIDE_ROWS = 50;
/** More new rows than this at once is new content, not an edit. */
export const MAX_NEW_ROWS = 5;

/** Glides `rows` to where they are now, each from `offset(row)` px further down. */
export function glideRowsFrom(
  rows: HTMLElement[],
  offset: (row: HTMLElement) => number,
  scope: Element,
): void {
  const moved = rows
    .map((row) => [row, offset(row)] as const)
    .filter(([, y]) => Math.abs(y) >= 0.5);
  if (!moved.length) return;
  const own = moved.map(([row]) => row.style.translate);
  for (const [row, y] of moved) row.style.translate = `0 ${y}px`;
  flipLayout(
    moved.map(([row]) => row),
    () => {
      moved.forEach(([row], i) => {
        row.style.translate = own[i]!;
        if (!row.getAttribute("style")) row.removeAttribute("style");
      });
    },
    { scope, easing: "interactive" },
  );
}

/**
 * For lists that render their own rows: call before the change and call the result after the
 * render. Rows are matched by key, so a row that moves to another group (a new element) glides
 * too, and new ones fade in. Repeats go on from where the rows are.
 *
 * ```ts
 * willUpdate() { this._play = captureRows(() => this._rows(), this); }
 * updated() { this._play?.(); }
 * ```
 */
export function captureRows(rows: () => Map<string, HTMLElement>, scope: Element): () => void {
  const first = rows();
  if (!first.size || first.size > MAX_GLIDE_ROWS || prefersReducedMotion()) return () => {};
  const top = (row: HTMLElement) => row.getBoundingClientRect().top;
  const before = new Map([...first].map(([key, row]) => [key, top(row)]));
  return () => {
    const now = [...rows()];
    if (now.length > MAX_GLIDE_ROWS) return;
    const from = new Map<HTMLElement, number>();
    const added: HTMLElement[] = [];
    for (const [key, row] of now) {
      const y = before.get(key);
      if (y === undefined) added.push(row);
      else from.set(row, y);
    }
    if (!from.size) return;
    const offsets = new Map([...from].map(([row, y]) => [row, y - top(row)]));
    glideRowsFrom([...from.keys()], (row) => offsets.get(row)!, scope);
    if (!added.length || added.length > MAX_NEW_ROWS) return;
    /* A reused element can still be on its way for the row that it showed before. */
    for (const row of added) for (const a of row.getAnimations?.() ?? []) a.cancel();
    staggerEnter(added, { scope, scale: 1 });
  };
}
