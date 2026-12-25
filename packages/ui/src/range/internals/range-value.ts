import { snapToRangeStep, stepPrecision } from "../../internals/utils/numeric-stepper.js";

/** Bounds surface shared by range handlers and the host. */
export type RangeBoundsHost = {
  min: number;
  max: number;
  step: number;
  from: number;
  to: number;
};

/** Clamps a number into `[min, max]`. */
export function clampRangeValue(host: RangeBoundsHost, value: number): number {
  return Math.min(host.max, Math.max(host.min, value));
}

/**
 * Snaps a value onto the `min + k * step` grid (native range semantics): relative to `min`,
 * never above `max`, rounded to the step's decimal precision.
 */
export function snapRangeValue(host: RangeBoundsHost, value: number): number {
  return snapToRangeStep(value, host.min, host.max, host.step);
}

/** Normalizes `from`/`to` so `from < to` after clamping and snapping. */
export function normalizeRangeSelection(
  host: RangeBoundsHost,
  from: number,
  to: number,
): { from: number; to: number } | null {
  const nextFrom = snapRangeValue(host, clampRangeValue(host, from));
  const nextTo = snapRangeValue(host, clampRangeValue(host, to));
  if (nextFrom >= nextTo) return null;
  return { from: nextFrom, to: nextTo };
}

/**
 * Like {@link normalizeRangeSelection} but never returns `null`: endpoints are always brought
 * inside `[min, max]`. When an ordered pair (`from < to`) collapses only because of clamping
 * (e.g. `max` shrank below both), the endpoints are separated by one step where the span allows.
 * An inverted pair from the consumer is clamped but left inverted (validation reports it).
 */
export function coerceRangeSelection(
  host: RangeBoundsHost,
  from: number,
  to: number,
): { from: number; to: number } {
  const normalized = normalizeRangeSelection(host, from, to);
  if (normalized) return normalized;
  let nextFrom = snapRangeValue(host, clampRangeValue(host, from));
  let nextTo = snapRangeValue(host, clampRangeValue(host, to));
  if (from < to && nextFrom >= nextTo) {
    const step = host.step > 0 ? host.step : 1;
    const raisedTo = snapRangeValue(host, nextFrom + step);
    if (raisedTo > nextFrom) {
      nextTo = raisedTo;
    } else {
      const loweredFrom = snapRangeValue(host, nextTo - step);
      if (loweredFrom < nextTo) nextFrom = loweredFrom;
    }
  }
  return { from: nextFrom, to: nextTo };
}

/** Decimal places for the value summary, derived from `step` (and `min`). */
export function rangeValueDecimals(step: number, min = 0): number {
  return stepPrecision(step > 0 ? step : 1, min);
}

/** Formats one endpoint for the value summary. */
export function formatRangeEndpoint(value: number, step: number, min = 0): string {
  return value.toFixed(rangeValueDecimals(step, min));
}

/** Parses `defaultValue` / form state `"from,to"`. */
export function parseRangeFormState(
  state: string,
  host: RangeBoundsHost,
): { from: number; to: number } | null {
  const parts = state.split(",").map((s) => Number(s.trim()));
  if (parts.length < 2 || parts.some((n) => Number.isNaN(n))) return null;
  return normalizeRangeSelection(host, parts[0], parts[1]);
}

/** Serializes the current range for form submission. */
export function serializeRangeFormValue(from: number, to: number): string {
  return `${from},${to}`;
}

/** Percent offsets for the selected highlight segment and thumb positions. */
export function rangeHighlightPercents(host: RangeBoundsHost): {
  fromPct: number;
  toPct: number;
  widthPct: number;
} {
  const span = host.max - host.min;
  if (!(span > 0)) return { fromPct: 0, toPct: 0, widthPct: 0 };
  const fromPct = ((clampRangeValue(host, host.from) - host.min) / span) * 100;
  const toPct = ((clampRangeValue(host, host.to) - host.min) / span) * 100;
  return { fromPct, toPct, widthPct: Math.max(0, toPct - fromPct) };
}
