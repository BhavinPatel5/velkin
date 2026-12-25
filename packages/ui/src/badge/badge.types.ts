/** Intent that drives the badge surface and ring color. */
export type VuBadgeColor = "default" | "primary" | "success" | "warning" | "danger";

/** Badge pill / dot scale. */
export type VuBadgeSize = "sm" | "md" | "lg";

/**
 * Trailing corner the badge anchors to over its slotted child. Logical (`end` mirrors in RTL):
 * `top-end` for counts / alerts, `bottom-end` for avatar status dots.
 */
export type VuBadgePosition = "top-end" | "bottom-end";

/**
 * How the badge sits on its anchor: `rectangular` straddles the bounding-box corner, `circular`
 * moves in to the edge of a round anchor, `auto` picks `circular` for a round `vu-avatar`.
 */
export type VuBadgeOverlap = "auto" | "rectangular" | "circular";
