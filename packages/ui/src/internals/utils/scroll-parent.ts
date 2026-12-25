/**
 * Nearest overflow scrollport ancestor in the flattened (composed) tree, or `null` for the
 * viewport / window. Follows slot assignment and crosses shadow-root boundaries, so a node
 * slotted into a shadow-DOM scroller (app shells) finds that scroller.
 */
export function getNearestScrollParent(node: Element): HTMLElement | null {
  let el = flatParentElement(node);
  while (el && el !== document.documentElement) {
    if (el instanceof HTMLElement && !(el instanceof HTMLSlotElement)) {
      const { overflowX, overflowY } = readOverflow(el);
      if (isScrollableOverflow(overflowY) || isScrollableOverflow(overflowX)) {
        return el;
      }
    }
    el = flatParentElement(el);
  }
  return null;
}

/** Flat-tree parent: the assigned slot, else the parent element, else the shadow host. */
function flatParentElement(node: Element): Element | null {
  if (node.assignedSlot) return node.assignedSlot;
  if (node.parentElement) return node.parentElement;
  const root = node.getRootNode();
  return root instanceof ShadowRoot ? root.host : null;
}

function isScrollableOverflow(value: string): boolean {
  return value === "auto" || value === "scroll" || value === "overlay";
}

/** Prefer computed style; fall back to inline when the environment doesn't resolve overflow (jsdom). */
function readOverflow(el: HTMLElement): { overflowX: string; overflowY: string } {
  const computed = getComputedStyle(el);
  let overflowY = computed.overflowY;
  let overflowX = computed.overflowX;
  if (!isScrollableOverflow(overflowY) && !isScrollableOverflow(overflowX)) {
    const inline = el.style.overflowY || el.style.overflowX || el.style.overflow;
    if (isScrollableOverflow(inline)) {
      overflowX = el.style.overflowX || inline;
      overflowY = el.style.overflowY || inline;
    }
  }
  return { overflowX, overflowY };
}
