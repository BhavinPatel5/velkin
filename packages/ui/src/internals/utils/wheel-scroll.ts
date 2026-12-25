/** Geometry of a scroll-snapping wheel: a scrolled list whose centred item is the selected one. */

/**
 * Scroll offset that centres item `index`. Measured from the item, so it holds whatever the list
 * height is. `0` when nothing has a size yet.
 */
export function wheelScrollTop(
  list: HTMLElement,
  items: readonly HTMLElement[],
  index: number,
): number {
  const itemHeight = items[0]?.offsetHeight ?? 0;
  if (!itemHeight) return 0;
  const clamped = Math.max(0, Math.min(index, items.length - 1));
  if (!list.clientHeight) return clamped * itemHeight;
  const centred = items[clamped]!.offsetTop - (list.clientHeight - itemHeight) / 2;
  return Math.max(0, Math.round(centred));
}

/** Index of the item closest to the centre of the list. */
export function wheelCenteredIndex(list: HTMLElement, items: readonly HTMLElement[]): number {
  const itemHeight = items[0]?.offsetHeight ?? 0;
  if (!itemHeight) return 0;

  const listRect = list.getBoundingClientRect();
  if (listRect.height > 0) {
    const centerY = listRect.top + listRect.height / 2;
    let bestIndex = 0;
    let bestDistance = Number.POSITIVE_INFINITY;
    let measured = false;
    items.forEach((item, index) => {
      const rect = item.getBoundingClientRect();
      if (rect.height <= 0) return;
      measured = true;
      const distance = Math.abs(rect.top + rect.height / 2 - centerY);
      if (distance < bestDistance) {
        bestDistance = distance;
        bestIndex = index;
      }
    });
    if (measured) return bestIndex;
  }

  const lead = list.clientHeight ? items[0]!.offsetTop - (list.clientHeight - itemHeight) / 2 : 0;
  const index = Math.round((list.scrollTop - lead) / itemHeight);
  return Math.max(0, Math.min(index, items.length - 1));
}
