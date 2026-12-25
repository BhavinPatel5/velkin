/** Public type aliases for `<vu-progress>`. Re-exported from `progress.ts`. */

/** Track thickness preset. */
export type VuProgressSize = "sm" | "md" | "lg";

/** Linear bar (default) or circular ring. */
export type VuProgressVariant = "default" | "ring";

/** Foreground fill intent token. */
export type VuProgressColor = "default" | "primary" | "success" | "warning" | "danger";

/** Normalized bar widths for determinate mode (0–100). */
export type VuProgressWidths = {
  progress: number;
  buffer: number;
};
