/** Discrete size preset; `sm`|`md`|`lg` align with button, list and tree heights. */
export type VuTabSize = "sm" | "md" | "lg";

/** Corner preset: `full` is the capsule segmented control (default), `md` a rounded rectangle. */
export type VuTabRadius = "full" | "md";

/** Layout axis for segment list — horizontal row (default) or vertical stack. */
export type VuTabOrientation = "horizontal" | "vertical";

/** Area whose sideways swipes change the tab: a selector or the element; empty for none. */
export type VuTabSwipeTarget = string | HTMLElement;

/** One segment entry — shorthand string or full object. */
export type VuTabStateObject = {
  value: string;
  label?: string;
  icon?: string;
  disabled?: boolean;
  /** Accessible name (and tooltip) for an icon-only segment with no visible `label`. */
  ariaLabel?: string;
};

export type VuTabStateItem = string | VuTabStateObject;

/** Normalized segment used internally after coercing shorthand strings. */
export type VuTabNormalizedItem = {
  value: string;
  label?: string;
  icon?: string;
  disabled?: boolean;
  ariaLabel?: string;
};

/** Detail payload for the `vu-change` event. */
export type VuTabChangeDetail = {
  value: string;
  previous: string;
  index: number;
  item: VuTabNormalizedItem;
  /** Segment button the user activated; `null` for programmatic updates that do not emit. */
  source: HTMLElement | null;
};
