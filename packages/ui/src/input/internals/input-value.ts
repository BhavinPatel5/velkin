import type { VuInputValue } from "../input.types.js";

/** Emitted scalar for text/number fields; empty stays empty. */
export function emittedInputValue(type: string, value: VuInputValue): string | number {
  if (type !== "number") return value == null ? "" : (value as string | number);
  if (value === "" || value == null) return "";
  const n = Number(value);
  return Number.isFinite(n) ? n : (value as string);
}

/** Digits after the decimal point (handles exponent notation such as `1e-7`). */
function fractionDigits(n: number): number {
  if (!Number.isFinite(n)) return 0;
  const text = String(n).toLowerCase();
  const [mantissa, exponent] = text.split("e");
  const frac = mantissa.split(".")[1]?.length ?? 0;
  return Math.max(0, frac - (exponent ? Number(exponent) : 0));
}

function parseNumber(raw: string | null | undefined): number | null {
  if (raw == null || String(raw).trim() === "") return null;
  const n = Number(raw);
  return Number.isFinite(n) ? n : null;
}

/**
 * Native `stepUp()` / `stepDown()` semantics (HTML "step" algorithm), computed in JS
 * because engines differ (jsdom throws) and floats drift (0.1 + 0.2):
 * - empty / unparsable value starts from 0;
 * - an off-step value snaps to the nearest step in the stepping direction;
 * - results clamp to the nearest valid step inside `[min, max]`;
 * - the step base is `min` (else 0) and results are rounded to the step's precision.
 * Returns `null` when the value would not move in the requested direction.
 */
export function stepInputNumber(
  value: VuInputValue,
  step: string | null,
  min: string | null,
  max: string | null,
  direction: 1 | -1,
): string | null {
  const stepRaw = (step ?? "").trim().toLowerCase();
  const stepParsed = parseNumber(stepRaw);
  const stepN = stepParsed !== null && stepParsed > 0 ? stepParsed : 1;
  const minN = parseNumber(min);
  const maxN = parseNumber(max);
  if (minN !== null && maxN !== null && maxN < minN) return null;

  const base = minN ?? 0;
  const precision = Math.max(fractionDigits(stepN), fractionDigits(base));
  const round = (n: number): number => Number(n.toFixed(precision));
  /* Step index relative to the base; snaps float noise (0.2 / 0.1 = 2.0000000000000004). */
  const indexOf = (n: number): number => {
    const q = (n - base) / stepN;
    const r = Math.round(q);
    return Math.abs(q - r) < 1e-9 ? r : q;
  };
  const at = (k: number): number => round(base + k * stepN);

  const before = parseNumber(value == null ? "" : String(value));
  const current = before ?? 0;
  const k = indexOf(current);
  let next: number;
  if (Number.isInteger(k)) {
    next = at(k + direction);
  } else {
    next = at(direction > 0 ? Math.ceil(k) : Math.floor(k));
  }

  if (minN !== null && next < minN) next = at(Math.ceil(indexOf(minN)));
  if (maxN !== null && next > maxN) next = at(Math.floor(indexOf(maxN)));

  if (before !== null) {
    if (direction > 0 && next <= before) return null;
    if (direction < 0 && next >= before) return null;
  }
  return String(next);
}
