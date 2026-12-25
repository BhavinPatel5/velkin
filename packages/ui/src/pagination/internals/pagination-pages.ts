import type { PaginationPageToken } from "../pagination.types.js";

/**
 * Builds visible page tokens for the numbered bar variant.
 *
 * The bar keeps a **constant slot count**, so prev / next never shift
 * under the pointer while paging: `windowSize + 4` slots, where `windowSize = maxVisiblePages - 2`
 * (at least one). Every layout fills exactly that many slots:
 *
 * - near the start: `1 … windowSize + 2`, `…`, last
 * - in the middle: first, `…`, window around `currentPage`, `…`, last
 * - near the end: first, `…`, last `windowSize + 2` pages
 *
 * When every page fits in the slot count, all pages are shown (no ellipsis hides a single page).
 *
 * `fitSlots` lowers the slot count when the row is too narrow. Below five slots there is no room
 * for first / last around the window, so only the current page and its neighbours remain.
 */
export function buildPaginationPages(
  totalPages: number,
  currentPage: number,
  maxVisiblePages: number,
  fitSlots = Infinity,
): PaginationPageToken[] {
  const pages: PaginationPageToken[] = [];
  const total = Number.isFinite(totalPages) ? Math.max(0, Math.floor(totalPages)) : 0;
  const max = Number.isFinite(maxVisiblePages) ? Math.max(1, Math.floor(maxVisiblePages)) : 5;
  const slots = Math.min(Math.max(1, max - 2) + 4, Math.max(1, Math.floor(fitSlots)));
  const windowSize = slots - 4;

  if (total <= slots) {
    for (let i = 1; i <= total; i++) pages.push(i);
    return pages;
  }

  const current = Math.min(
    Math.max(1, Number.isFinite(currentPage) ? Math.round(currentPage) : 1),
    total,
  );
  if (slots < 5) {
    if (slots < 3) return [current];
    if (current <= 2) return [1, 2, "ellipsis"];
    if (current >= total - 1) return ["ellipsis", total - 1, total];
    return ["ellipsis", current, "ellipsis"];
  }

  const startPage = current - Math.floor((windowSize - 1) / 2);
  const endPage = startPage + windowSize - 1;
  /* Pages shown on the open side when one ellipsis is dropped (keeps the slot count). */
  const edgeRun = slots - 2;

  if (startPage <= 3) {
    for (let i = 1; i <= edgeRun; i++) pages.push(i);
    pages.push("ellipsis", total);
    return pages;
  }

  if (endPage >= total - 2) {
    pages.push(1, "ellipsis");
    for (let i = total - edgeRun + 1; i <= total; i++) pages.push(i);
    return pages;
  }

  pages.push(1, "ellipsis");
  for (let i = startPage; i <= endPage; i++) pages.push(i);
  pages.push("ellipsis", total);
  return pages;
}

/** Full slot count of the numbered bar, before any narrowing. */
export function paginationSlotCount(totalPages: number, maxVisiblePages: number): number {
  return buildPaginationPages(totalPages, 1, maxVisiblePages).length;
}

/** Page slots that fit beside the two arrows in `width` px; unmeasured sizes mean no limit. */
export function paginationFitSlots(size: {
  width: number;
  control: number;
  pagesGap: number;
  barGap: number;
}): number {
  const { width, control, pagesGap, barGap } = size;
  if (!(width > 0) || !(control > 0)) return Infinity;
  /* Half a pixel of slack: a content-sized row measures exactly its own width. */
  const room = width + 0.5 - 2 * (control + barGap) + pagesGap;
  return Math.max(1, Math.floor(room / (control + pagesGap)));
}
