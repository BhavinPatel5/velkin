import type { VuMeterStatus } from "../meter.types.js";

/** A usable range: missing ends become 0 and 100, reversed ends swap, an empty range widens. */
export function meterRange(min: unknown, max: unknown): [number, number] {
  let lo = Number.isFinite(min) ? (min as number) : 0;
  let hi = Number.isFinite(max) ? (max as number) : 100;
  if (hi < lo) [lo, hi] = [hi, lo];
  return [lo, hi === lo ? lo + 1 : hi];
}

/** Status of `value`, following the HTML `meter` rules for `low`, `high` and `optimum`. */
export function meterStatus(
  value: number,
  [lo, hi]: readonly [number, number],
  low?: number | null,
  high?: number | null,
  optimum?: number | null,
): VuMeterStatus {
  if (!Number.isFinite(value) || (!Number.isFinite(low) && !Number.isFinite(high))) return "none";
  const clamp = (v: number, from: number) => Math.max(from, Math.min(hi, v));
  const a = Number.isFinite(low) ? clamp(low!, lo) : lo;
  const b = Number.isFinite(high) ? clamp(high!, a) : hi;
  const best = Number.isFinite(optimum) ? clamp(optimum!, lo) : (lo + hi) / 2;
  if (best < a) return value <= a ? "good" : value <= b ? "warning" : "critical";
  if (best > b) return value >= b ? "good" : value >= a ? "warning" : "critical";
  return value >= a && value <= b ? "good" : "warning";
}

/**
 * Round shares (0–1) to `digits` percent decimals so that they still add up to the rounded total
 * (largest remainder): three thirds read 34, 33 and 33, not 33 three times.
 */
export function roundShares(shares: readonly number[], digits: number): number[] {
  const unit = 10 ** (digits + 2);
  // toFixed drops float noise, so 0.29 * 100 is 29 and not 28.999….
  const scaled = shares.map((s) => Number((s * unit).toFixed(6)));
  const out = scaled.map(Math.floor);
  let left = Math.round(scaled.reduce((a, b) => a + b, 0)) - out.reduce((a, b) => a + b, 0);
  const order = scaled.map((s, i) => [s - Math.floor(s), i] as const).sort((a, b) => b[0] - a[0]);
  for (const [, i] of order) {
    if (left <= 0) break;
    out[i]!++;
    left--;
  }
  return out.map((v) => v / unit);
}
