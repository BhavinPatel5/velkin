import type { VuCheckbox } from "../../checkbox/checkbox.js";
import { isUserSetProp } from "../../internals/utils/component-presets.js";

/** Tracks which forwarded props on a group member were set by the coordinator. */
export type CheckboxGroupAttrOwnership = WeakMap<Element, Set<string>>;

export function checkboxGroupOwns(
  owned: CheckboxGroupAttrOwnership,
  el: Element,
  prop: string,
): boolean {
  return owned.get(el)?.has(prop) ?? false;
}

export function checkboxGroupSetOwnership(
  owned: CheckboxGroupAttrOwnership,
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

export function checkboxGroupClaimAttribute(
  owned: CheckboxGroupAttrOwnership,
  el: VuCheckbox,
  prop: "size",
  value: string,
): void {
  const isOwned = checkboxGroupOwns(owned, el, prop);
  /* A default size the member reflected itself is not the consumer's choice. */
  if (isOwned || !el.hasAttribute(prop) || !isUserSetProp(el, prop)) {
    el.size = value as VuCheckbox["size"];
    checkboxGroupSetOwnership(owned, el, prop, true);
  }
}

export function checkboxGroupClaimBooleanAttribute(
  owned: CheckboxGroupAttrOwnership,
  el: VuCheckbox,
  prop: "disabled" | "readonly",
  value: boolean,
): void {
  if (value) {
    const isOwned = checkboxGroupOwns(owned, el, prop);
    if (isOwned || !el.hasAttribute(prop)) {
      el[prop] = true;
      checkboxGroupSetOwnership(owned, el, prop, true);
    }
  } else {
    checkboxGroupReleaseAttribute(owned, el, prop);
  }
}

export function checkboxGroupReleaseAttribute(
  owned: CheckboxGroupAttrOwnership,
  el: VuCheckbox,
  prop: string,
): void {
  if (!checkboxGroupOwns(owned, el, prop)) return;
  if (prop === "disabled") el.disabled = false;
  else if (prop === "readonly") el.readonly = false;
  else if (prop === "size") {
    el.removeAttribute(prop);
  }
  checkboxGroupSetOwnership(owned, el, prop, false);
}

/** Gives a member the group's `variant` unless it has its own; back to `plain` when the group is. */
export function checkboxGroupForwardVariant(
  owned: CheckboxGroupAttrOwnership,
  el: VuCheckbox,
  variant: VuCheckbox["variant"],
): void {
  if (!checkboxGroupOwns(owned, el, "variant")) {
    if (variant === "plain" || isUserSetProp(el, "variant")) return;
    checkboxGroupSetOwnership(owned, el, "variant", true);
  }
  el.variant = variant;
}
