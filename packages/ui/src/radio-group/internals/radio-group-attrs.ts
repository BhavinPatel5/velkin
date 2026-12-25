import type { VuRadio } from "../../radio/radio.js";
import { isUserSetProp } from "../../internals/utils/component-presets.js";

/** Tracks which forwarded props on a group member were set by the coordinator. */
export type RadioGroupAttrOwnership = WeakMap<Element, Set<string>>;

export function radioGroupOwns(owned: RadioGroupAttrOwnership, el: Element, prop: string): boolean {
  return owned.get(el)?.has(prop) ?? false;
}

export function radioGroupSetOwnership(
  owned: RadioGroupAttrOwnership,
  el: Element,
  prop: string,
  isOwned: boolean,
): void {
  let set = owned.get(el);
  if (!set) {
    if (!isOwned) return;
    set = new Set();
    owned.set(el, set);
  }
  if (isOwned) set.add(prop);
  else set.delete(prop);
}

export function radioGroupClaimAttribute(
  owned: RadioGroupAttrOwnership,
  el: VuRadio,
  prop: "size",
  value: string,
): void {
  const isOwned = radioGroupOwns(owned, el, prop);
  /* A default size the member reflected itself is not the consumer's choice. */
  if (isOwned || !el.hasAttribute(prop) || !isUserSetProp(el, prop)) {
    el.size = value as VuRadio["size"];
    radioGroupSetOwnership(owned, el, prop, true);
  }
}

export function radioGroupClaimBooleanAttribute(
  owned: RadioGroupAttrOwnership,
  el: VuRadio,
  prop: "disabled" | "readonly",
  value: boolean,
): void {
  if (value) {
    const isOwned = radioGroupOwns(owned, el, prop);
    if (isOwned || !el.hasAttribute(prop)) {
      el[prop] = true;
      radioGroupSetOwnership(owned, el, prop, true);
    }
  } else {
    radioGroupReleaseAttribute(owned, el, prop);
  }
}

export function radioGroupReleaseAttribute(
  owned: RadioGroupAttrOwnership,
  el: VuRadio,
  prop: string,
): void {
  if (!radioGroupOwns(owned, el, prop)) return;
  if (prop === "disabled") el.disabled = false;
  else if (prop === "readonly") el.readonly = false;
  radioGroupSetOwnership(owned, el, prop, false);
}

/** Gives a member the group's `variant` unless it has its own; back to `plain` when the group is. */
export function radioGroupForwardVariant(
  owned: RadioGroupAttrOwnership,
  el: VuRadio,
  variant: VuRadio["variant"],
): void {
  if (!radioGroupOwns(owned, el, "variant")) {
    if (variant === "plain" || isUserSetProp(el, "variant")) return;
    radioGroupSetOwnership(owned, el, "variant", true);
  }
  el.variant = variant;
}
