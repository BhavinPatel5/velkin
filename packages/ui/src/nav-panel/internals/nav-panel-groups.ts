import type { VuNavPanelItem } from "../nav-panel.types.js";

export type NavPanelGroup = {
  key: string;
  label: string;
  items: VuNavPanelItem[];
};

/** True when the item is a static section header (not selectable). */
export function isNavPanelHeader(item: VuNavPanelItem): boolean {
  return item.kind === "header";
}

/** True when the item is a non-interactive separator row. */
export function isNavPanelDivider(item: VuNavPanelItem): boolean {
  return item.kind === "divider";
}

/** True when the item is not activatable (header or divider). */
export function isNavPanelStatic(item: VuNavPanelItem): boolean {
  return isNavPanelHeader(item) || isNavPanelDivider(item);
}

/** True when the row shows a checkbox/radio control (menubar-style). */
export function isNavPanelCheckable(item: VuNavPanelItem): boolean {
  return item.kind === "checkbox" || item.kind === "radio";
}

/** True when the item can appear in icon-rail mode (icon rows + checkable; static never show). */
export function isNavPanelRailVisible(item: VuNavPanelItem): boolean {
  if (isNavPanelStatic(item)) return false;
  if (isNavPanelCheckable(item)) return true;
  return !!item.icon?.trim();
}

/** True when any item declares a `category`. */
export function navPanelHasCategories(items: VuNavPanelItem[]): boolean {
  return items.some((item) => !isNavPanelStatic(item) && !!item.category?.trim());
}

/**
 * Builds sections in the order the author wrote them. Each `category` becomes one collapsible group
 * where it first appears (later rows of that category join it); uncategorized rows stay where they
 * are as unlabelled groups (no heading, never collapsible), so nothing is moved and no heading is
 * invented.
 */
export function buildNavPanelGroups(items: VuNavPanelItem[]): NavPanelGroup[] | null {
  if (!navPanelHasCategories(items)) return null;

  const groups: NavPanelGroup[] = [];
  const byCategory = new Map<string, NavPanelGroup>();
  let flatRun: NavPanelGroup | null = null;
  for (const item of items) {
    const category = isNavPanelStatic(item) ? "" : (item.category?.trim() ?? "");
    if (!category) {
      if (!flatRun) {
        flatRun = { key: `__flat-${groups.length}`, label: "", items: [] };
        groups.push(flatRun);
      }
      flatRun.items.push(item);
      continue;
    }
    flatRun = null;
    let group = byCategory.get(category);
    if (!group) {
      group = { key: `${category}-${groups.length}`, label: category, items: [] };
      byCategory.set(category, group);
      groups.push(group);
    }
    group.items.push(item);
  }
  return groups;
}

/** `heading:<key>` of the same group in the new `items`, or `""` when the key is no heading there. */
export function moveNavPanelHeadingKey(
  rovingKey: string,
  previousItems: VuNavPanelItem[] | undefined,
  items: VuNavPanelItem[],
): string {
  if (!previousItems || !rovingKey.startsWith("heading:")) return "";
  const key = rovingKey.slice("heading:".length);
  const label = labelledGroups(previousItems).find((group) => group.key === key)?.label;
  const moved = labelledGroups(items).find((group) => group.label === label);
  return moved ? `heading:${moved.key}` : "";
}

/** Flat item list in visual order (for keyboard lookup). */
export function flattenNavPanelItems(
  items: VuNavPanelItem[],
  groups: NavPanelGroup[] | null,
): VuNavPanelItem[] {
  if (!groups) return items;
  return groups.flatMap((group) => group.items);
}

/** Sections with a heading, the ones that can collapse. */
function labelledGroups(items: VuNavPanelItem[]): NavPanelGroup[] {
  return buildNavPanelGroups(items)?.filter((group) => group.label) ?? [];
}

/** Group keys for the current `items` list. */
export function collectNavPanelGroupKeys(items: VuNavPanelItem[]): string[] {
  return labelledGroups(items).map((group) => group.key);
}

/**
 * Merges known group keys into `collapsedGroups` (default expanded). A key holds the position of its
 * group, so a group that moved since `previousItems` takes its state along to its new key.
 */
export function mergeNavPanelCollapsedGroups(
  items: VuNavPanelItem[],
  current: Record<string, boolean>,
  previousItems: VuNavPanelItem[] = [],
): Record<string, boolean> {
  const groups = labelledGroups(items);
  if (!groups.length) return current;

  const oldKeys = new Map(labelledGroups(previousItems).map(({ label, key }) => [label, key]));
  const next = { ...current };
  for (const { label, key } of groups) {
    const oldKey = oldKeys.get(label) ?? key;
    if (oldKey !== key) delete next[oldKey];
    next[key] = current[oldKey] ?? current[key] ?? false;
  }
  return next;
}

/** Hint string for collapsed rows (label, description, badge). */
export function navPanelRowHint(item: VuNavPanelItem): string {
  const parts = [item.label.trim()];
  if (item.description?.trim()) parts.push(item.description.trim());
  if (item.badge?.trim()) parts.push(item.badge.trim());
  return parts.join(" · ");
}

/** Stable row value key. */
export function navPanelRowValue(item: VuNavPanelItem, index: number): string {
  return item.value ?? `${item.label}-${index}`;
}

/** `rel` for external anchors. */
export function navPanelRowRel(item: VuNavPanelItem): string | undefined {
  if (item.rel?.trim()) return item.rel.trim();
  if (item.target === "_blank") return "noopener noreferrer";
  return undefined;
}
