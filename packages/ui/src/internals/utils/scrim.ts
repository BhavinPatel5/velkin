import {
  bindAnimationFinish,
  prefersReducedMotion,
  readMotionDurationMs,
  readMotionEasing,
} from "./motion.js";

/**
 * Scrim (backdrop) fade for modal surfaces: dialog, drawer, overlay, date-picker mobile sheet.
 *
 * Animates either a scrim element (`[part="backdrop"]`) or the `::backdrop` of a top-layer
 * `<dialog>` / `[popover]` through WAAPI (`pseudoElement: "::backdrop"`), on `opacity` only:
 * - enter: `--vu-duration-normal` + `--vu-ease-out-fluid`;
 * - exit: `--vu-duration-exit` + `--vu-ease-in-out-cubic` (faster than enter);
 * - reduced motion: instant (no animation, `onFinish` runs synchronously).
 *
 * A reversal mid-fade (close during open) starts from the current opacity, so the scrim never
 * jumps. The exit holds opacity 0 (`fill: forwards`) until the host hides the surface; the next
 * {@link fadeScrimIn} (or {@link resetScrim}) clears it.
 *
 * ```ts
 * // native <dialog> after showModal():
 * fadeScrimIn(dialog, { backdrop: true, scope: this });
 * // before close():
 * fadeScrimOut(dialog, { backdrop: true, scope: this, onFinish: () => dialog.close() });
 * ```
 */
export interface ScrimFadeOptions {
  /** Animate the element's `::backdrop` instead of the element itself. Default: `false`. */
  backdrop?: boolean;
  /** Element whose theme tokens (`--vu-duration-*`, `--vu-ease-*`) apply. Default: the target. */
  scope?: Element | null;
  /** Explicit duration in ms (still zeroed under reduced motion). Default: the theme token. */
  durationMs?: number;
  /** Explicit easing. Default: the theme enter / exit easing. */
  easing?: string;
  /** Runs once the fade completes (or immediately when skipped). Not called when superseded. */
  onFinish?: () => void;
}

const SCRIM_ANIMATION_ID = "vu-scrim";
const BACKDROP = "::backdrop";

/** Running scrim animation per target, keyed by pseudo-element (`""` = the element itself). */
const running = new WeakMap<Element, Map<string, Animation>>();

function slotKey(backdrop: boolean | undefined): string {
  return backdrop ? BACKDROP : "";
}

function takeRunning(element: Element, pseudo: string): Animation | undefined {
  return running.get(element)?.get(pseudo);
}

function setRunning(element: Element, pseudo: string, animation: Animation | null): void {
  let map = running.get(element);
  if (!animation) {
    map?.delete(pseudo);
    return;
  }
  if (!map) {
    map = new Map();
    running.set(element, map);
  }
  map.set(pseudo, animation);
}

/** Current opacity of an in-flight scrim animation (0–1), or undefined when idle. */
function inFlightOpacity(animation: Animation | undefined): number | undefined {
  if (!animation || animation.playState === "idle") return undefined;
  const effect = animation.effect as KeyframeEffect | null;
  if (!effect || typeof effect.getKeyframes !== "function") return undefined;
  const frames = effect.getKeyframes();
  const from = Number(frames[0]?.opacity);
  const to = Number(frames.at(-1)?.opacity);
  if (!Number.isFinite(from) || !Number.isFinite(to)) return undefined;
  const progress = effect.getComputedTiming?.().progress;
  if (typeof progress !== "number") return animation.playState === "finished" ? to : from;
  return from + (to - from) * progress;
}

function runScrimFade(
  element: Element | null | undefined,
  direction: "in" | "out",
  options: ScrimFadeOptions,
): Animation | null {
  if (!element) {
    options.onFinish?.();
    return null;
  }
  const pseudo = slotKey(options.backdrop);
  const previous = takeRunning(element, pseudo);
  const startOpacity = inFlightOpacity(previous) ?? (direction === "in" ? 0 : 1);
  previous?.cancel();
  setRunning(element, pseudo, null);

  if (prefersReducedMotion() || typeof element.animate !== "function") {
    options.onFinish?.();
    return null;
  }

  const scope = options.scope ?? element;
  const tokenMs = readMotionDurationMs(scope, direction === "in" ? "normal" : "exit");
  const fullMs = options.durationMs ?? tokenMs;
  const endOpacity = direction === "in" ? 1 : 0;
  // A reversal only travels the remaining distance.
  const duration = Math.max(0, Math.round(fullMs * Math.abs(endOpacity - startOpacity)));
  const easing = options.easing ?? readMotionEasing(scope, direction === "in" ? "enter" : "exit");

  let animation: Animation;
  try {
    animation = element.animate([{ opacity: startOpacity }, { opacity: endOpacity }], {
      duration,
      easing,
      fill: direction === "in" ? "none" : "forwards",
      id: SCRIM_ANIMATION_ID,
      ...(pseudo ? { pseudoElement: pseudo } : {}),
    });
  } catch {
    // `::backdrop` animation unsupported (or the element is not in the top layer): instant.
    options.onFinish?.();
    return null;
  }

  setRunning(element, pseudo, animation);
  const clear = (): void => {
    if (takeRunning(element, pseudo) === animation && direction === "in") {
      setRunning(element, pseudo, null);
    }
  };
  animation.addEventListener?.("finish", clear);
  bindAnimationFinish(animation, duration, options.onFinish);
  return animation;
}

/** Fades a scrim (or a top-layer element's `::backdrop`) in. Returns null when skipped. */
export function fadeScrimIn(
  element: Element | null | undefined,
  options: ScrimFadeOptions = {},
): Animation | null {
  return runScrimFade(element, "in", options);
}

/** Fades a scrim (or a top-layer element's `::backdrop`) out. Returns null when skipped. */
export function fadeScrimOut(
  element: Element | null | undefined,
  options: ScrimFadeOptions = {},
): Animation | null {
  return runScrimFade(element, "out", options);
}

/** Fades a scrim toward `open` (in when true, out when false). */
export function fadeScrim(
  element: Element | null | undefined,
  open: boolean,
  options: ScrimFadeOptions = {},
): Animation | null {
  return open ? fadeScrimIn(element, options) : fadeScrimOut(element, options);
}

/** Cancels any scrim fade on the target and drops the held exit opacity. */
export function resetScrim(
  element: Element | null | undefined,
  options: Pick<ScrimFadeOptions, "backdrop"> = {},
): void {
  if (!element) return;
  const pseudo = slotKey(options.backdrop);
  takeRunning(element, pseudo)?.cancel();
  setRunning(element, pseudo, null);
}
