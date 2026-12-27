/**
 * Theme duration token names (`--vu-duration-*`).
 * - `exit`: overlay / dismiss exits (`var(--vu-duration-fast)` by default; always faster than enter).
 * - `pulse`: idle loader period (skeleton, indeterminate progress); never an overlay duration.
 * - `spin`: spinner rotation period.
 * - `moment`: one signature moment (hop, pop, sparks).
 * - `step`: delay between neighbours in a wave.
 */
export type MotionDurationToken =
  "instant" | "fast" | "normal" | "slow" | "exit" | "pulse" | "spin" | "moment" | "step";

/** A duration token name, or its full custom property (`"--vu-duration-exit"`). */
export type MotionDurationInput = MotionDurationToken | `--vu-duration-${MotionDurationToken}`;

/** Enter-side duration tokens accepted by {@link readEnterDurationMs}. */
export type MotionEnterDurationToken = "fast" | "normal" | "slow";

/**
 * Semantic easing roles mapped to `--vu-ease-*` tokens.
 * - `enter`: reveal (`--vu-ease-out-fluid`).
 * - `exit`: dismiss / close in place (`--vu-ease-in-out-cubic`).
 * - `leave`: exits that travel off-screen, e.g. sheets (`--vu-ease-in-cubic`).
 * - `interactive`: state changes and repositioning (`--vu-ease-out-cubic`).
 * - `snap`: moments that answer a press (`--vu-ease-snap`).
 * - `pop`: slight overshoot in expressive themes, `interactive` in calm ones (`--vu-ease-pop`).
 */
export type MotionEasingRole = "enter" | "exit" | "leave" | "interactive" | "snap" | "pop";

/** Fallback ms values when theme vars are unavailable (match `vu-theme-core`). */
export const MOTION_DURATION_MS: Record<MotionDurationToken, number> = {
  instant: 0,
  fast: 120,
  normal: 200,
  slow: 300,
  exit: 120,
  pulse: 1800,
  spin: 1000,
  moment: 420,
  step: 60,
};

/** Token read before the static fallback when a theme predates the token (exit → fast). */
const MOTION_DURATION_ALIAS: Partial<Record<MotionDurationToken, MotionDurationToken>> = {
  exit: "fast",
};

const MOTION_EASING_FALLBACK: Record<MotionEasingRole, string> = {
  enter: "cubic-bezier(0.32, 0.72, 0, 1)",
  exit: "cubic-bezier(0.645, 0.045, 0.355, 1)",
  leave: "cubic-bezier(0.55, 0.055, 0.675, 0.19)",
  interactive: "cubic-bezier(0.215, 0.61, 0.355, 1)",
  snap: "cubic-bezier(0.16, 1, 0.3, 1)",
  pop: "cubic-bezier(0.215, 0.61, 0.355, 1)",
};

const MOTION_EASING_TOKEN: Record<MotionEasingRole, string> = {
  enter: "out-fluid",
  exit: "in-out-cubic",
  leave: "in-cubic",
  interactive: "out-cubic",
  snap: "snap",
  pop: "pop",
};

/** Role read before the static fallback when a theme predates the token (in-cubic → in-out-cubic). */
const MOTION_EASING_ALIAS: Partial<Record<MotionEasingRole, MotionEasingRole>> = {
  leave: "exit",
};

/** Media query string for `prefers-reduced-motion: reduce`. */
export const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

/** Reference ms used by popover presets before theme scaling. */
export const POPOVER_PRESET_DURATION_BASE = { enter: 220, exit: 160 } as const;

/** Shared spring curves for overlay / dialog enter (keep in sync with popover presets). */
export const MOTION_SPRING = {
  soft: "cubic-bezier(0.34, 1.28, 0.64, 1)",
  pop: "cubic-bezier(0.34, 1.56, 0.64, 1)",
  /** Anticipation (dips below 0). Opt-in loud presets only; menus and popovers exit on cubic. */
  exit: "cubic-bezier(0.36, 0, 0.66, -0.4)",
} as const;

/** Returns true when the user prefers reduced motion; SSR-safe. */
export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined" || !window.matchMedia) return false;
  return window.matchMedia(REDUCED_MOTION_QUERY).matches;
}

/** True when `theme.motion` is `"expressive"` around `scope` and motion is not reduced. */
export function isExpressiveMotion(scope?: Element | null): boolean {
  return !prefersReducedMotion() && Number(readCssCustomProperty(scope, "--vu-motion-amount")) > 0;
}

/** Zeroes duration when reduced motion is preferred. */
export function motionDurationMs(durationMs: number): number {
  return prefersReducedMotion() ? 0 : durationMs;
}

/** Wires onfinish + timeout fallback for environments with partial WAAPI (e.g. jsdom). */
export function bindAnimationFinish(
  animation: Animation,
  durationMs: number,
  onFinish?: () => void,
): void {
  if (!onFinish) return;
  let settled = false;
  // eslint-disable-next-line prefer-const -- read by finish/cancel closures before the later assignment; const would hit the TDZ
  let fallback: ReturnType<typeof setTimeout> | undefined;
  const finish = (): void => {
    if (settled) return;
    settled = true;
    if (fallback !== undefined) clearTimeout(fallback);
    onFinish();
  };
  animation.onfinish = finish;
  // A cancelled animation must not "finish" later via the fallback timer (would fire
  // after-open/close callbacks for a superseded transition or a disconnected host).
  animation.addEventListener?.("cancel", () => {
    settled = true;
    if (fallback !== undefined) clearTimeout(fallback);
  });
  if (durationMs === 0) {
    queueMicrotask(finish);
    return;
  }
  fallback = setTimeout(finish, durationMs + 50);
}

/** Parses a CSS time value (`120ms`, `0.3s`) into milliseconds. */
export function parseDurationMs(raw: string): number {
  const value = raw.trim();
  if (!value) return 0;
  if (value.endsWith("ms")) return Number.parseFloat(value) || 0;
  if (value.endsWith("s")) return (Number.parseFloat(value) || 0) * 1000;
  const n = Number.parseFloat(value);
  return Number.isFinite(n) ? n : 0;
}

/** Reads a computed custom property from `scope` or `:root`; SSR-safe. */
export function readCssCustomProperty(
  scope: Element | null | undefined,
  name: string,
  fallback = "",
): string {
  if (typeof getComputedStyle === "undefined") return fallback;
  const target = scope ?? document.documentElement;
  const value = getComputedStyle(target).getPropertyValue(name).trim();
  return value || fallback;
}

function durationTokenName(input: MotionDurationInput): MotionDurationToken {
  const prefix = "--vu-duration-";
  return (input.startsWith(prefix) ? input.slice(prefix.length) : input) as MotionDurationToken;
}

/**
 * Resolves a `--vu-duration-*` theme token to milliseconds (raw theme value; not reduced-motion
 * aware). Accepts a token name (`"exit"`) or the full property (`"--vu-duration-exit"`), and the
 * scope may be omitted:
 *
 * ```ts
 * readMotionDurationMs(this, "normal");
 * readMotionDurationMs("--vu-duration-exit");
 * ```
 *
 * A token missing from the theme falls back to its alias (`exit` → `fast`), then to
 * {@link MOTION_DURATION_MS}.
 */
export function readMotionDurationMs(token?: MotionDurationInput): number;
export function readMotionDurationMs(
  scope: Element | null | undefined,
  token?: MotionDurationInput,
): number;
export function readMotionDurationMs(
  scopeOrToken?: Element | null | MotionDurationInput,
  tokenArg: MotionDurationInput = "normal",
): number {
  const tokenOnly = typeof scopeOrToken === "string";
  const scope = tokenOnly ? null : scopeOrToken;
  const token = durationTokenName(tokenOnly ? scopeOrToken : tokenArg);
  const fallbackMs = MOTION_DURATION_MS[token] ?? MOTION_DURATION_MS.normal;
  const alias = MOTION_DURATION_ALIAS[token];
  const aliasRaw = alias ? readCssCustomProperty(scope, `--vu-duration-${alias}`) : "";
  const raw = readCssCustomProperty(scope, `--vu-duration-${token}`, aliasRaw || `${fallbackMs}ms`);
  return parseDurationMs(raw);
}

/**
 * Overlay enter duration (ms) from the theme, reduced-motion aware (0 under `reduce`).
 * Default token `normal` (menus, popovers); dialogs, drawers and sheets pass `"slow"`.
 * Use in place of raw `OPEN_MS` constants for timers and WAAPI durations.
 */
export function readEnterDurationMs(
  scope?: Element | null,
  token: MotionEnterDurationToken = "normal",
): number {
  return motionDurationMs(readMotionDurationMs(scope, token));
}

/**
 * Overlay exit duration (ms) from `--vu-duration-exit` (faster than enter), reduced-motion aware.
 * Use in place of raw `CLOSE_MS` constants for timers and WAAPI durations.
 */
export function readExitDurationMs(scope?: Element | null): number {
  return motionDurationMs(readMotionDurationMs(scope, "exit"));
}

/** Resolves a theme time token (`--vu-tooltip-delay`, etc.) to milliseconds. */
export function readThemeTimeMs(
  scope: Element | null | undefined,
  tokenKebab: string,
  fallbackMs: number,
): number {
  const raw = readCssCustomProperty(scope, `--vu-${tokenKebab}`, `${fallbackMs}ms`);
  return parseDurationMs(raw);
}

/** Resolves `--vu-ease-*` from the theme for enter, exit, leave, or interactive motion. */
export function readMotionEasing(
  scope: Element | null | undefined,
  role: MotionEasingRole,
): string {
  const token = MOTION_EASING_TOKEN[role];
  const alias = MOTION_EASING_ALIAS[role];
  const aliasValue = alias
    ? readCssCustomProperty(scope, `--vu-ease-${MOTION_EASING_TOKEN[alias]}`)
    : "";
  return readCssCustomProperty(
    scope,
    `--vu-ease-${token}`,
    aliasValue || MOTION_EASING_FALLBACK[role],
  );
}

/**
 * Scales a popover preset duration to the active theme: enter against `--vu-duration-normal`,
 * exit against `--vu-duration-exit` (faster than enter). Reduced-motion aware.
 */
export function resolvePopoverDurationMs(
  scope: Element | null | undefined,
  phase: "open" | "close",
  presetMs: number,
): number {
  const token: MotionDurationToken = phase === "open" ? "normal" : "exit";
  const base =
    phase === "open" ? POPOVER_PRESET_DURATION_BASE.enter : POPOVER_PRESET_DURATION_BASE.exit;
  const themeMs = readMotionDurationMs(scope, token);
  return motionDurationMs(Math.round(themeMs * (presetMs / base)));
}

/**
 * Popover easing for one phase. A preset that declares a theme role for the phase (neutral
 * presets, the cubic exit of `scale` / `chromeMenu`, the `sheet` leave) reads `--vu-ease-*` at
 * play time; bespoke presets (springs, platform imitations, 3D) keep their registry curve.
 */
export function resolvePopoverEasing(
  scope: Element | null | undefined,
  _phase: "open" | "close",
  _preset: string,
  presetEasing: string,
  themeRole?: MotionEasingRole,
): string {
  return themeRole ? readMotionEasing(scope, themeRole) : presetEasing;
}
