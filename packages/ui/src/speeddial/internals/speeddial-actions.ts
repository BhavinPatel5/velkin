import { getDeepActiveElement, isComposedWithin } from "../../internals/utils/focus.js";
import { isMenuRowDisabled } from "../../internals/utils/menu.js";
import { VuButton } from "../../button/button.js";
import type { VuSpeeddialPlacement, VuSpeeddialSize } from "../speeddial.types.js";

/** Collects focusable action rows from the default slot (native buttons and `vu-button`). */
export function collectSpeeddialMenuRows(assigned: Element[]): HTMLElement[] {
  const rows: HTMLElement[] = [];
  for (const el of assigned) {
    if (!(el instanceof HTMLElement)) continue;
    if (el instanceof HTMLButtonElement) {
      rows.push(el);
      continue;
    }
    if (el instanceof VuButton) {
      rows.push(el);
      continue;
    }
    if (el.getAttribute("role") === "menuitem") {
      rows.push(el);
      continue;
    }
    const nested =
      el.querySelector<HTMLElement>('[role="menuitem"]') ??
      el.querySelector<HTMLButtonElement>("button");
    if (nested) rows.push(nested);
  }
  return rows;
}

/** Focusable control for a menu row (inner `<button>` for `vu-button`). */
export function speeddialRowFocusTarget(row: HTMLElement): HTMLElement | null {
  if (row instanceof HTMLButtonElement) return row;
  if (row instanceof VuButton) {
    return row.shadowRoot?.querySelector<HTMLButtonElement>('[part="base"]') ?? null;
  }
  if (row.matches("button, [href], [tabindex]")) return row;
  return row.querySelector<HTMLElement>(
    'button:not([disabled]), [href], [tabindex]:not([tabindex="-1"])',
  );
}

/** Whether a speed-dial row should be skipped for keyboard focus. */
export function isSpeeddialRowDisabled(row: HTMLElement): boolean {
  if (isMenuRowDisabled(row)) return true;
  if (row instanceof VuButton) return row.disabled || row.loading;
  return false;
}

/** Applies roving `tabindex` on one row. */
export function applySpeeddialRowTabIndex(row: HTMLElement, tabIndex: number): void {
  const target = speeddialRowFocusTarget(row) ?? row;
  target.setAttribute("tabindex", String(tabIndex));
}

/** A `vu-button` that can render a role on its inner `<button>` (where focus actually lands). */
type InnerRoleButton = VuButton & { innerRole: string | null };

function hasInnerRole(row: HTMLElement): row is InnerRoleButton {
  return row instanceof VuButton && "innerRole" in row;
}

/**
 * Stagger travel for action rows: each row settles toward the FAB's far side, so it starts a few
 * pixels nearer the FAB (physical axes: the cluster is placed with physical left / top).
 */
export function speeddialStaggerOffset(expand: VuSpeeddialPlacement): { x?: number; y?: number } {
  const travel = 8;
  if (expand === "top") return { y: travel };
  if (expand === "bottom") return { y: -travel };
  if (expand === "left") return { x: travel };
  return { x: -travel };
}

/** Syncs `role="menuitem"`, roving tabindex and (for `vu-button` rows) the dial's size + round shape. */
export function syncSpeeddialMenuRows(
  rows: HTMLElement[],
  open: boolean,
  size?: VuSpeeddialSize,
): void {
  rows.forEach((row, index) => {
    if (row instanceof VuButton && size) {
      // Property relay (rule: never setAttribute on child vu-*): actions match the FAB height and shape.
      if (row.size !== size) row.size = size;
      if (row.radius !== "full") row.radius = "full";
    }
    if (hasInnerRole(row)) {
      // The menuitem role belongs on the focused inner control, not the role-less host.
      row.innerRole = "menuitem";
      row.removeAttribute("role");
    } else {
      row.setAttribute("role", "menuitem");
    }
    const tabIndex = open && index === 0 ? 0 : -1;
    applySpeeddialRowTabIndex(row, tabIndex);
  });
}

/** Moves roving focus to `index`, skipping disabled rows. */
export function focusSpeeddialRowAt(rows: HTMLElement[], index: number): void {
  if (rows.length === 0) return;
  const len = rows.length;
  for (let offset = 0; offset < len; offset++) {
    const i = (((index + offset) % len) + len) % len;
    const row = rows[i];
    if (isSpeeddialRowDisabled(row)) continue;
    rows.forEach((r, ri) => applySpeeddialRowTabIndex(r, ri === i ? 0 : -1));
    speeddialRowFocusTarget(row)?.focus();
    return;
  }
}

/** Row that holds the focus, if any. */
export function activeSpeeddialMenuRow(rows: HTMLElement[]): HTMLElement | null {
  // `document.activeElement` is retargeted to the outermost shadow host; read the deep focus.
  const active = getDeepActiveElement();
  if (!active) return null;
  return rows.find((row) => isComposedWithin(row, active)) ?? null;
}
