/** Visual chip treatments — tinted (`soft`) or filled (`solid`) capsule. */
export type VuChipVariant = "soft" | "solid";

/** Intent palette; token keys only (same vocabulary as vu-button). */
export type VuChipColor = "default" | "primary" | "success" | "warning" | "danger";

/** Compact-control height: `sm`|`md`|`lg` = 24 / 28 / 32px (`--vu-control-height-compact-*`). Same names as button's `size` for relay. */
export type VuChipSize = "sm" | "md" | "lg";

/** Who initiated close — mirrors `vu-alert` close reasons. */
export type VuChipCloseReason = "user" | "method";

/** Payload for cancelable `vu-close` before optional host removal. */
export type VuChipCloseDetail = {
  label: string;
  value: string;
  reason: VuChipCloseReason;
};

/** Payload for `vu-change` when an interactive chip toggles `selected`. */
export type VuChipChangeDetail = {
  selected: boolean;
  value: string;
  label: string;
};

/** What `vu-chip` needs from the `vu-chip-group` around it. */
export type VuChipGroupHost = {
  /** @internal A chip rendered again, so the group's tab stop may have to move. */
  _onChipUpdated(): void;
};
