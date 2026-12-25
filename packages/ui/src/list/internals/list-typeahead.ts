import type { VuListitem } from "../../list-item/list-item.js";

/** Label text for type-ahead and a11y (prop, then light DOM text). */
export function listItemLabel(item: VuListitem): string {
  const fromProp = item.label.trim();
  if (fromProp) return fromProp;
  return (item.textContent ?? "").trim().split(/\s+/).slice(0, 8).join(" ");
}

/** Next item whose label starts with `query`; a longer prefix may keep the current item. */
export function findListTypeaheadMatch(
  items: readonly VuListitem[],
  startIndex: number,
  query: string,
): number | null {
  const q = query.toLowerCase();
  if (!q) return null;
  const n = items.length;
  const first = q.length > 1 ? 0 : 1;
  for (let step = 0; step < n; step++) {
    const idx = (startIndex + first + step) % n;
    const label = listItemLabel(items[idx]!);
    if (label.toLowerCase().startsWith(q)) return idx;
  }
  return null;
}
