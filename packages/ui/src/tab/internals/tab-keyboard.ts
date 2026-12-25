import { resolveIsRtl } from "../../internals/utils/dir.js";
import {
  findFirstEnabledTabIndex,
  findLastEnabledTabIndex,
  findNextEnabledTabIndex,
  tabSelectedIndex,
  tabStopIndex,
} from "./tab-items.js";
import type { VuTabNormalizedItem, VuTabOrientation } from "../tab.types.js";

/** Keyboard surface the tab key handler coordinates. */
export type TabKeyboardHost = {
  disabled: boolean;
  orientation: VuTabOrientation;
  selectedValue: string;
  items: VuTabNormalizedItem[];
  readonly renderRoot: HTMLElement | DocumentFragment;
  readonly shadowRoot: ShadowRoot | null;
  updateComplete: Promise<boolean>;
  /** Value a key press asked a controlled parent for; focus follows if the parent accepts it. */
  pendingFocusValue: string | null;
  setSelectedIndex(index: number, source: HTMLElement | null): void;
  segmentAt(index: number): HTMLElement | null;
};

/** True when the host or an ancestor establishes RTL layout. */
export function tabIsRtl(host: HTMLElement): boolean {
  const dirHost = host.closest("[dir]");
  if (dirHost?.getAttribute("dir") === "rtl") return true;
  if (dirHost?.getAttribute("dir") === "ltr") return false;
  return resolveIsRtl(host);
}

/** Resolves logical forward/back keys for the current layout axis. */
export function tabArrowKeys(
  host: HTMLElement,
  orientation: VuTabOrientation = "horizontal",
): {
  forward: string;
  backward: string;
} {
  if (orientation === "vertical") {
    return { forward: "ArrowDown", backward: "ArrowUp" };
  }
  const rtl = tabIsRtl(host);
  return {
    forward: rtl ? "ArrowLeft" : "ArrowRight",
    backward: rtl ? "ArrowRight" : "ArrowLeft",
  };
}

/** Focuses a prop-mode button or the button inside a slotted `<vu-tab-item>`. */
function focusTabSegment(target: HTMLElement | null): void {
  if (!target) return;
  if ("focusSegment" in target && typeof target.focusSegment === "function") {
    (target as HTMLElement & { focusSegment(): void }).focusSegment();
    return;
  }
  if (target instanceof HTMLButtonElement) {
    target.focus();
    return;
  }
  target.querySelector<HTMLButtonElement>(".btn")?.focus();
}

/** True when focus is on the host's own segments or its slotted items. */
function tabHasFocus(host: HTMLElement): boolean {
  const root = host.getRootNode() as Document | ShadowRoot;
  return host.contains(root.activeElement);
}

/**
 * Runs after a new controlled `value` rendered. Frameworks such as React commit it in a
 * later task than the key press, so the focus move waits for it here. Any other value
 * drops the request, and focus the user has moved elsewhere is never taken back.
 */
export function settleTabPendingFocus(host: TabKeyboardHost & HTMLElement): void {
  const pending = host.pendingFocusValue;
  if (pending === null) return;
  host.pendingFocusValue = null;
  if (host.selectedValue !== pending || !tabHasFocus(host)) return;
  focusTabSegment(host.segmentAt(tabSelectedIndex(host.items, pending)));
}

/** Radiogroup arrow / Home / End handling per APG segmented control patterns. */
export function onTabKeydown(host: TabKeyboardHost & HTMLElement, event: KeyboardEvent): void {
  if (host.disabled) return;
  const items = host.items;
  const count = items.length;
  if (!count) return;

  /* A disabled selection cannot hold focus, so keys start from the segment that does. */
  const selectedIndex = tabSelectedIndex(items, host.selectedValue);
  const current = tabStopIndex(items, selectedIndex);
  let next = current;
  const { forward, backward } = tabArrowKeys(host, host.orientation);

  switch (event.key) {
    case forward:
      next = findNextEnabledTabIndex(items, current, 1);
      break;
    case backward:
      next = findNextEnabledTabIndex(items, current, -1);
      break;
    case "Home": {
      const first = findFirstEnabledTabIndex(items);
      if (first >= 0) next = first;
      break;
    }
    case "End": {
      const last = findLastEnabledTabIndex(items);
      if (last >= 0) next = last;
      break;
    }
    default:
      return;
  }

  event.preventDefault();
  host.pendingFocusValue = null;
  if (next !== selectedIndex) {
    /* segmentAt resolves slotted <vu-tab-item>s too, so slot mode still emits vu-change. */
    host.setSelectedIndex(next, host.segmentAt(next));
    /* Not selected yet: a controlled parent may still accept, now or in a later task. */
    if (host.selectedValue !== items[next].value) host.pendingFocusValue = items[next].value;
  }

  /* Focus the segment that is actually selected after this update. A parent that sets
     `value` later is handled by `settleTabPendingFocus`. */
  void host.updateComplete.then(async () => {
    await host.updateComplete;
    const selected = tabSelectedIndex(host.items, host.selectedValue);
    focusTabSegment(host.segmentAt(selected >= 0 ? selected : next));
  });
}
