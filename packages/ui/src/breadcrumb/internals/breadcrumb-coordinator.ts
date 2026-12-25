import type { VuBreadcrumbItem } from "../../breadcrumb-item/breadcrumb-item.js";
import type { VuBreadcrumbSize } from "../breadcrumb.types.js";

/**
 * Internal slot after the ellipsis. The kept trailing items move there while collapsed, so reading
 * order and Tab order match what is on screen.
 */
export const BREADCRUMB_TRAILING_SLOT = "trailing";

/** Mirrors group props onto every slotted item and puts the trailing ones after the ellipsis. */
export function breadcrumbForwardAttributes(
  items: VuBreadcrumbItem[],
  opts: {
    size: VuBreadcrumbSize;
    collapsed: boolean;
    leading: number;
    trailing: number;
    /** Group `disabled`: relayed as the item's internal `groupDisabled` (never its own `disabled`). */
    disabled?: boolean;
  },
): void {
  const total = items.length;
  const { size, collapsed, leading, trailing } = opts;
  const trailingStart = total - trailing;

  items.forEach((item, i) => {
    item.setAttribute("role", "listitem");
    item.size = size;
    item.groupDisabled = opts.disabled ?? false;

    const isLeading = i < leading;
    const isTrailing = i >= trailingStart;
    const isHidden = collapsed && !isLeading && !isTrailing;

    item.hidden = isHidden;

    if (collapsed && isTrailing) item.slot = BREADCRUMB_TRAILING_SLOT;
    else if (item.slot === BREADCRUMB_TRAILING_SLOT) item.removeAttribute("slot");

    const isFirstVisible = collapsed ? isLeading && i === 0 : i === 0;
    item.first = isFirstVisible;
  });
}
