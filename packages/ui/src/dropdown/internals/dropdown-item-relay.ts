import { VuDropdownItem } from "../../dropdown-item/dropdown-item.js";
import type { VuDropdownItemSize } from "../../dropdown-item/dropdown-item.types.js";
import type { VuDropdownSize } from "../dropdown.types.js";

/** Host surface for menu density relay onto slotted items and nested flyouts. */
export type DropdownItemRelayHost = {
  size: VuDropdownSize;
  readonly _items: VuDropdownItem[] | undefined;
  querySelectorAll(selectors: string): NodeListOf<Element>;
  isSameMenuFlyout(flyout: Element): boolean;
};

const ownedItemAttrs = new WeakMap<Element, Set<string>>();

function ownsItem(el: Element, attr: string): boolean {
  return ownedItemAttrs.get(el)?.has(attr) ?? false;
}

function setItemOwnership(el: Element, attr: string, owned: boolean): void {
  let set = ownedItemAttrs.get(el);
  if (!set) {
    if (!owned) return;
    set = new Set();
    ownedItemAttrs.set(el, set);
  }
  if (owned) set.add(attr);
  else set.delete(attr);
}

/** Relays via Lit `@property` (not `setAttribute`) so items update through their own reactive cycle. */
function claimItemSize(el: VuDropdownItem, value: VuDropdownItemSize): void {
  const owned = ownsItem(el, "size");
  if (owned || !el.hasAttribute("size")) {
    el.size = value;
    setItemOwnership(el, "size", true);
  }
}

/** Forwards host `size` to slotted items and nested flyouts without their own; aligns labels. */
export function syncDropdownItems(host: DropdownItemRelayHost): void {
  const items = (host._items ?? []).filter((el) => el instanceof VuDropdownItem);
  const anyLeading = items.some((el) => el.hasLeading());
  for (const el of items) {
    claimItemSize(el, host.size);
    el._reserveStart = anyLeading && !el.hasLeading();
  }
  syncDropdownSubmenuFlyouts(host);
}

/** Relays host menu density onto nested `trigger="submenu"` flyouts. */
export function syncDropdownSubmenuFlyouts(host: DropdownItemRelayHost): void {
  for (const flyout of host.querySelectorAll("vu-dropdown")) {
    if (host.isSameMenuFlyout(flyout)) continue;
    const el = flyout as HTMLElement & {
      trigger?: string;
      size?: VuDropdownSize;
      hasAttribute(name: string): boolean;
    };
    if (el.trigger !== "submenu") continue;
    // `size` reflects, so after the first relay the attribute exists: track ownership instead.
    if (ownsItem(el, "size") || !el.hasAttribute("size")) {
      el.size = host.size;
      setItemOwnership(el, "size", true);
    }
  }
}
