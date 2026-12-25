import { snapToRangeStep, stepPrecision } from "../../internals/utils/numeric-stepper.js";

/** Bounds surface shared by slider handlers and the host. */
export type SliderBoundsHost = {
  min: number;
  max: number;
  step: number;
  value: number;
};

/** Clamps a number into `[min, max]`. */
export function clampSliderValue(host: SliderBoundsHost, value: number): number {
  return Math.min(host.max, Math.max(host.min, value));
}

/**
 * Snaps a value onto the `min + k * step` grid (native range semantics): relative to `min`,
 * never above `max`, rounded to the step's decimal precision.
 */
export function snapSliderValue(host: SliderBoundsHost, value: number): number {
  return snapToRangeStep(value, host.min, host.max, host.step);
}

/** Decimal places for the value summary, derived from `step` (and `min`). */
export function sliderValueDecimals(step: number, min = 0): number {
  return stepPrecision(step > 0 ? step : 1, min);
}

/** Formats the value for the header summary. */
export function formatSliderValue(value: number, step: number, min = 0): string {
  return value.toFixed(sliderValueDecimals(step, min));
}

/** Parses `defaultValue` / form state as a number. */
export function parseSliderFormState(state: string, host: SliderBoundsHost): number | null {
  const next = Number(state.trim());
  if (Number.isNaN(next)) return null;
  return snapSliderValue(host, clampSliderValue(host, next));
}

/** Serializes the current value for form submission. */
export function serializeSliderFormValue(value: number): string {
  return String(value);
}

/** Fill width percent for the accent segment (`0` at min, `100` at max). */
export function sliderFillPercent(host: SliderBoundsHost, position: number): number {
  const span = host.max - host.min;
  if (!(span > 0)) return 0;
  const clamped = clampSliderValue(host, position);
  return ((clamped - host.min) / span) * 100;
}

/** Track fraction (0..1) → snapped value on the `min + k * step` grid. */
export function sliderValueFromFraction(host: SliderBoundsHost, fraction: number): number {
  const f = Math.min(1, Math.max(0, Number.isFinite(fraction) ? fraction : 0));
  return snapSliderValue(host, clampSliderValue(host, host.min + f * (host.max - host.min)));
}

/**
 * Native thumb width in px — the pointer target the CSS geometry assumes. `--slider-hit` is
 * `max(visual thumb, --vu-target-min)`; `offsetWidth` ignores the press `scale`.
 */
export function readSliderHitPx(host: Element, thumb: HTMLElement | null, fallback = 24): number {
  const target =
    typeof getComputedStyle === "undefined"
      ? NaN
      : parseFloat(getComputedStyle(host).getPropertyValue("--vu-target-min"));
  const min = Number.isFinite(target) && target > 0 ? target : fallback;
  return Math.max(min, thumb?.offsetWidth ?? 0);
}
