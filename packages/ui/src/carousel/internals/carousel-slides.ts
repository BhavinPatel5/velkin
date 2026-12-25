/** Slide discovery and ARIA relay helpers for `<vu-carousel>` + `<vu-carousel-item>`. */

import type { VuCarouselItem } from "../../carousel-item/carousel-item.js";
import type { VuCarouselItemOrientation } from "../../carousel-item/carousel-item.types.js";

export const CAROUSEL_ITEM_TAG = "vu-carousel-item";

export function isCarouselItem(el: Element): el is VuCarouselItem {
  return el.tagName.toLowerCase() === CAROUSEL_ITEM_TAG;
}

/** Collects slotted `<vu-carousel-item>` children (ignores text nodes and other tags). */
export function getCarouselItems(slot: HTMLSlotElement | null): VuCarouselItem[] {
  if (!slot) return [];
  return (slot.assignedElements({ flatten: true }) as Element[]).filter(isCarouselItem);
}

/** Relays slide ARIA + visibility onto each item via Lit properties (not setAttribute). */
export function syncCarouselItems(
  items: VuCarouselItem[],
  opts: {
    slideRole: string;
    positionLabel: (index: number, total: number) => string;
    start: number;
    end: number;
    orientation: VuCarouselItemOrientation;
  },
): void {
  const total = items.length;
  items.forEach((item, i) => {
    item.slideRole = opts.slideRole;
    item.positionLabel = opts.positionLabel(i, total);
    item.inView = i >= opts.start && i < opts.end;
    item.orientation = opts.orientation;
  });
}

export const CAROUSEL_DRAG_THRESHOLD = 50;

/** Pointer travel (px) after which a press is a drag, so the click that follows is cancelled. */
export const CAROUSEL_CLICK_SLOP = 10;

export function carouselDragShouldNavigate(delta: number): boolean {
  return Math.abs(delta) >= CAROUSEL_DRAG_THRESHOLD;
}

/**
 * Physical drag delta → navigation. In RTL the next slide sits to the left, so dragging the
 * content right (positive delta) advances.
 */
export function carouselDragDirection(delta: number, rtl = false): "prev" | "next" | null {
  if (!carouselDragShouldNavigate(delta)) return null;
  const towardsStart = rtl ? delta < 0 : delta > 0;
  return towardsStart ? "prev" : "next";
}

/** Controls that keep their own pointer gestures; links are left out so linked slides can be swiped. */
export function isCarouselDragControlTarget(path: EventTarget[]): boolean {
  return path.some((node) => {
    if (!(node instanceof Element)) return false;
    const tag = node.tagName?.toLowerCase();
    if (tag === "button" || tag === "input" || tag === "textarea" || tag === "select") {
      return true;
    }
    return (node as HTMLElement).isContentEditable === true;
  });
}
