export type NumericStepperBounds = {
  min: number;
  max?: number;
  step: number;
  precision: number;
  wrap: boolean;
};

export function roundPrecision(n: number, precision: number): number {
  if (!Number.isFinite(n) || precision <= 0) return n;
  const f = 10 ** precision;
  return Math.round(n * f) / f;
}

/** Number of fraction digits in `n` (handles exponent notation such as `1e-7`). */
export function decimalPlaces(n: number): number {
  if (!Number.isFinite(n)) return 0;
  const m = /(?:\.(\d+))?(?:[eE]([+-]?\d+))?$/.exec(String(n));
  if (!m) return 0;
  const fraction = m[1] ? m[1].length : 0;
  const exponent = m[2] ? Number(m[2]) : 0;
  return Math.max(0, fraction - exponent);
}

/**
 * Effective rounding precision for stepped values: the larger of the explicit
 * `precision` and the decimals carried by `step` / `min`, so `0.1 + 0.2` snaps to `0.3`.
 */
export function stepPrecision(step: number, min = 0, precision = 0): number {
  return Math.max(precision > 0 ? precision : 0, decimalPlaces(step), decimalPlaces(min));
}

/** Step used to move the value: a non-positive or non-finite `step` (e.g. `step="any"`) steps by 1. */
export function effectiveStep(step: number): number {
  return step > 0 && Number.isFinite(step) ? step : 1;
}

function boundsPrecision(bounds: NumericStepperBounds): number {
  return stepPrecision(bounds.step, Number.isFinite(bounds.min) ? bounds.min : 0, bounds.precision);
}

export function clampNumber(n: number, min: number, max?: number): number {
  if (!Number.isFinite(n)) return n;
  let v = n;
  if (v < min) v = min;
  if (max !== undefined && v > max) v = max;
  return v;
}

/**
 * Snaps `value` onto the `min + k * step` grid inside `[min, max]` (native `<input type=range>`
 * semantics): snapping is relative to `min`, the result never exceeds `max` (largest on-grid
 * value ≤ max) and is rounded to the step's decimal precision.
 */
export function snapToRangeStep(value: number, min: number, max: number, step: number): number {
  if (!Number.isFinite(value)) return value;
  const lo = Math.min(min, max);
  const hi = Math.max(min, max);
  const s = step > 0 && Number.isFinite(step) ? step : 1;
  const precision = stepPrecision(s, lo);
  const clamped = Math.min(hi, Math.max(lo, value));
  let k = Math.round((clamped - lo) / s);
  let next = roundPrecision(lo + k * s, precision);
  if (next > hi) {
    k = Math.floor(roundPrecision((hi - lo) / s, 10));
    next = roundPrecision(lo + k * s, precision);
  }
  return next;
}

export function snapToStep(n: number, bounds: NumericStepperBounds): number {
  if (!(bounds.step > 0) || !Number.isFinite(n)) return n;
  const base = Number.isFinite(bounds.min) ? bounds.min : 0;
  const k = Math.round((n - base) / bounds.step);
  return roundPrecision(base + k * bounds.step, boundsPrecision(bounds));
}

export function normalizeStepperNumber(n: number, bounds: NumericStepperBounds): number {
  if (!Number.isFinite(n)) return n;
  return clampNumber(snapToStep(n, bounds), bounds.min, bounds.max);
}

export function stepWrapped(current: number, delta: number, bounds: NumericStepperBounds): number {
  if (!bounds.wrap || bounds.max === undefined) {
    return clampNumber(snapToStep(current + delta, bounds), bounds.min, bounds.max);
  }
  const span = bounds.max - bounds.min + effectiveStep(bounds.step);
  if (!(span > 0)) return clampNumber(current, bounds.min, bounds.max);
  const precision = boundsPrecision(bounds);
  let next = roundPrecision(current + delta, precision);
  while (next > bounds.max) next = roundPrecision(next - span, precision);
  while (next < bounds.min) next = roundPrecision(next + span, precision);
  return roundPrecision(next, precision);
}

export function canDecrease(value: number, bounds: NumericStepperBounds): boolean {
  if (bounds.wrap) return true;
  return (
    !Number.isFinite(value) ||
    roundPrecision(value - effectiveStep(bounds.step), boundsPrecision(bounds)) >= bounds.min
  );
}

export function canIncrease(value: number, bounds: NumericStepperBounds): boolean {
  if (bounds.wrap) return true;
  if (bounds.max === undefined) return true;
  return (
    !Number.isFinite(value) ||
    roundPrecision(value + effectiveStep(bounds.step), boundsPrecision(bounds)) <= bounds.max
  );
}
