/** Row role: `danger` marks a destructive action (destructive menu role). */
export type VuDropdownItemColor = "default" | "danger";

/** Density preset for row padding and type. */
export type VuDropdownItemSize = "sm" | "md" | "lg";

/** Row interaction pattern inside a menu. */
export type VuDropdownItemKind = "default" | "checkbox" | "radio";

/** `vu-select` when the row is activated. */
export type VuDropdownItemSelectDetail = {
  value: string;
  label: string;
  color: VuDropdownItemColor;
  selected: boolean;
  kind: VuDropdownItemKind;
  checked: boolean;
  href: string;
};
