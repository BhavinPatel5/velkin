import type {
  VuButtonColor,
  VuButtonRadius,
  VuButtonSize,
  VuButtonVariant,
} from "../button/button.types.js";

/** Visual treatment forwarded to children. Mirrors `VuButtonVariant`. */
export type VuButtonGroupVariant = VuButtonVariant;

/** Token intent forwarded to children (`default`/`primary`/`danger`). Mirrors `VuButtonColor`. */
export type VuButtonGroupColor = VuButtonColor;

/** Discrete size forwarded to children. Mirrors `VuButtonSize`. */
export type VuButtonGroupSize = VuButtonSize;

/** Corner shape forwarded to children: `full` capsule or `md` rounded rectangle. Mirrors `VuButtonRadius`. */
export type VuButtonGroupRadius = VuButtonRadius;

/** Layout axis; `horizontal` (default) lays children inline, `vertical` stacks them. */
export type VuButtonGroupOrientation = "horizontal" | "vertical";

/** Position of a child inside an attached cluster — set by the group on each `<vu-button>` for corner flattening. */
export type VuButtonAttached = "first" | "middle" | "last" | "only";

/** Selection model for a `<vu-button-group>`. */
export type VuButtonGroupSelectionMode = "none" | "single" | "multiple";

/** Detail payload for the `vu-change` event fired when the cluster's selection changes. */
export type VuButtonGroupChangeDetail = {
  /** Selected value when `selectionMode === "single"`; `""` when nothing is selected. Always `""` in `multiple` / `none` modes. */
  value: string;
  /** Selected values when `selectionMode === "multiple"`. Single-element array in `single` mode (or empty). Always `[]` in `none` mode. */
  values: string[];
  /** The button the user activated to cause this change; `null` for programmatic value updates. */
  source: HTMLElement | null;
};
