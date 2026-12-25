/**
 * Coerces `page` to a whole page inside `[1, totalPages]`. When `totalPages` is below 1
 * (data still loading) the page is only rounded and kept at least 1, so a transient empty
 * total does not discard the consumer's page.
 */
export function paginationClampPage(page: number, totalPages: number): number {
  const whole = Number.isFinite(page) ? Math.round(page) : 1;
  const atLeastOne = Math.max(1, whole);
  const total = Number.isFinite(totalPages) ? Math.floor(totalPages) : 0;
  if (total < 1) return atLeastOne;
  return Math.min(atLeastOne, total);
}

/** Returns the next selectable page in `direction`, or `current` when blocked. */
export function paginationNextAvailablePage(
  current: number,
  totalPages: number,
  disabledPages: number[],
  direction: number,
): number {
  const start = paginationClampPage(current, totalPages);
  let page = start;
  while (true) {
    page += direction;
    if (page < 1 || page > totalPages) return start;
    if (!disabledPages.includes(page)) return page;
  }
}

/** True when `page` is a whole page in range and not disabled. */
export function paginationCanActivatePage(
  page: number,
  totalPages: number,
  disabledPages: number[],
): boolean {
  return Number.isInteger(page) && page >= 1 && page <= totalPages && !disabledPages.includes(page);
}
