/** Preferred expansion side before viewport flip. */
export type VuSpeeddialPlacement = "top" | "bottom" | "left" | "right";

/** FAB hit-target scale. */
export type VuSpeeddialSize = "sm" | "md" | "lg";

/** `vu-open-change` when `open` toggles (controlled / v-model:open). */
export type VuSpeeddialOpenChangeDetail = {
  open: boolean;
  /** Resolved expansion side after viewport clamping. */
  placement: VuSpeeddialPlacement;
};
