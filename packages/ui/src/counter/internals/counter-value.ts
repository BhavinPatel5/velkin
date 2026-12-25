import type { FieldValidationController } from "../../internals/form/field-validation-controller.js";
import type { VuCounterChangeDetail, VuCounterChangeReason } from "../counter.types.js";

/** Value / input surface the counter value helpers mutate. */
export type CounterValueHost = {
  value: number;
  min: number;
  max?: number;
  step: number;
  /** Step actually applied by keys / buttons (`step` when valid, else 1). */
  stepSize: number;
  /** `max` when usable (ignored when unset, NaN, or below `min`). */
  effectiveMax?: number;
  disabled: boolean;
  readonly: boolean;
  allowTyping: boolean;
  allowEmpty: boolean;
  commitOnly: boolean;
  defaultNumber: number;
  _lastCommitted: number;
  /** Raw text typed into the input while editing (kept so partial input such as `1.` is not overwritten). */
  _rawInput: string | null;
  _validation: FieldValidationController;
  normalizeNumber(n: number): number;
  clamp(n: number): number;
  stepWrapped(current: number, delta: number): number;
  syncFormValue(): void;
  syncValidity(): void;
  validateInput(): boolean;
  setValue(next: number): void;
  dispatchEvent(event: Event): boolean;
};

/** Assigns `value` and optionally emits `vu-change` when it differs from the last committed value. */
export function commitCounterValue(
  host: CounterValueHost,
  next: number,
  reason: VuCounterChangeReason,
  emit: boolean,
): void {
  const previous = Number.isFinite(host.value) ? host.value : host._lastCommitted;
  if (Object.is(previous, next)) {
    // No-op commits (e.g. ArrowUp at max, hold at a bound) must not emit `vu-change`.
    host.value = next;
    return;
  }
  host.value = next;
  if (emit) {
    emitCounterChange(host, reason, previous);
  }
}

/** Dispatches `vu-change` and updates `_lastCommitted`. */
export function emitCounterChange(
  host: CounterValueHost,
  reason: VuCounterChangeReason,
  previous: number,
): void {
  const detail: VuCounterChangeDetail = {
    value: host.value,
    previous,
    reason,
  };
  host.dispatchEvent(
    new CustomEvent<VuCounterChangeDetail>("vu-change", {
      detail,
      bubbles: true,
      composed: true,
    }),
  );
  /* An empty field is a committed value too: the next change must be compared with it. */
  host._lastCommitted = host.value;
}

/** Applies a signed step delta, validates, and syncs form state. */
export function applyCounterStep(
  host: CounterValueHost,
  delta: number,
  reason: "increment" | "decrement",
): void {
  if (host.disabled || host.readonly) return;
  host._rawInput = null;
  const base = Number.isFinite(host.value) ? host.value : host.min;
  const next = host.stepWrapped(base, delta);
  host._validation.activate();
  commitCounterValue(host, next, reason, true);
  host.validateInput();
  host.syncFormValue();
  host.syncValidity();
}

/** Handles live typing in the number input. */
export function onCounterInputChange(host: CounterValueHost, e: Event): void {
  if (host.disabled || host.readonly || !host.allowTyping) return;

  const raw = (e.target as HTMLInputElement).value;
  host._rawInput = raw;

  // Parse only while typing: clamping / step snapping happen on blur or Enter so partial
  // input (e.g. "5" on the way to "50" with min=10) is never rewritten mid-edit.
  const parsed = raw.trim() === "" ? Number.NaN : Number(raw);
  const next = Number.isFinite(parsed) ? parsed : Number.NaN;

  host._validation.activate();
  if (!host.commitOnly && (Number.isFinite(next) || host.allowEmpty)) {
    const previous = host._lastCommitted;
    host.value = next;
    if (!Object.is(previous, next)) emitCounterChange(host, "input", previous);
    host.validateInput();
  } else {
    host.value = next;
  }

  host.syncFormValue();
  host.syncValidity();
}

/** Normalizes on blur and emits `vu-change` when the committed value changed. */
export function onCounterInputBlur(host: CounterValueHost): void {
  host._rawInput = null;
  host._validation.activate();
  const previous = host._lastCommitted;
  if (!Number.isFinite(host.value)) {
    if (!host.allowEmpty) host.value = host.clamp(host.defaultNumber);
  } else {
    host.value = host.normalizeNumber(host.value);
  }
  if (!Object.is(previous, host.value)) emitCounterChange(host, "input", previous);
  host.validateInput();
  host.syncFormValue();
  host.syncValidity();
}

/** Arrow / Page / Home / End keyboard stepping for the spinbutton input. */
export function onCounterKeyDown(host: CounterValueHost, e: KeyboardEvent): void {
  if (host.disabled || host.readonly) return;
  const pageDelta = host.stepSize * 10;
  switch (e.key) {
    case "ArrowUp":
      e.preventDefault();
      applyCounterStep(host, host.stepSize, "increment");
      break;
    case "ArrowDown":
      e.preventDefault();
      applyCounterStep(host, -host.stepSize, "decrement");
      break;
    case "PageUp":
      e.preventDefault();
      applyCounterStep(host, pageDelta, "increment");
      break;
    case "PageDown":
      e.preventDefault();
      applyCounterStep(host, -pageDelta, "decrement");
      break;
    case "Home":
      e.preventDefault();
      host.setValue(host.min);
      break;
    case "End":
      e.preventDefault();
      if (host.effectiveMax !== undefined) host.setValue(host.effectiveMax);
      break;
    case "Enter":
      if (host.allowTyping && host._rawInput !== null) onCounterInputBlur(host);
      break;
    default:
      break;
  }
}
