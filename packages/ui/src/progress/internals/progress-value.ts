import type { VuProgressWidths } from "../progress.types.js";

/** Default `max` when the prop is non-finite or not positive. */
const DEFAULT_MAX = 100;

/** Finite, positive `max` (non-finite / `<= 0` → 100). Shared by ARIA and the bar widths. */
export function normalizeProgressMax(max: unknown): number {
  const n = Number(max);
  return Number.isFinite(n) && n > 0 ? n : DEFAULT_MAX;
}

/** Clamps `value` into `[0, max]`; non-finite input (`NaN`, `undefined`) becomes 0. */
export function clampProgressValue(value: unknown, max: unknown): number {
  const ceiling = normalizeProgressMax(max);
  const n = Number(value);
  if (!Number.isFinite(n)) return 0;
  return Math.min(Math.max(0, n), ceiling);
}

/** Rounded percentage of `value` in `[0, max]` — the same figure the bar draws. */
export function progressPercent(value: unknown, max: unknown): number {
  return (clampProgressValue(value, max) / normalizeProgressMax(max)) * 100;
}

/** Computes foreground + buffer fill percentages for determinate mode. */
export function progressWidths(value: unknown, max: unknown, buffer: unknown): VuProgressWidths {
  const percentage = progressPercent(value, max);
  const bufferPercentage = progressPercent(buffer, max);

  const totalWidth = Math.min(percentage + bufferPercentage, 100);
  const progress = Math.min(percentage, totalWidth);
  const bufferWidth = progress + Math.min(bufferPercentage, totalWidth - progress);

  return { progress, buffer: bufferWidth };
}
