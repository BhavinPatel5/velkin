import { bindAnimationFinish, prefersReducedMotion, readMotionDurationMs } from "./motion.js";

const MOMENT_ID = "vu-moment";

export interface MomentOptions {
  /** Wait before it starts (ms), e.g. from `waveDelays`. Ignored when it interrupts another moment. */
  delayMs?: number;
  /** Length (ms). Default `--vu-duration-moment`. */
  durationMs?: number;
  /** Runs once when it ends (or immediately when skipped). */
  onFinish?: () => void;
}

function moments(el: Element): Animation[] {
  return (el.getAnimations?.() ?? []).filter((a) => a.id === MOMENT_ID);
}

/** True while a moment is visibly moving `el` (not while it waits for its delay). */
export function isInMoment(el: Element): boolean {
  return moments(el).some(
    (a) =>
      a.playState === "running" &&
      Number(a.currentTime ?? 0) > Number(a.effect?.getTiming().delay ?? 0),
  );
}

/** Stops moments on `el`, also ones that still wait for their delay. */
export function cancelMoments(el: Element): void {
  for (const a of moments(el)) a.cancel();
}

/**
 * Plays one short `transform` moment that starts and ends at rest. A second call picks up from
 * the live position, so fast repeats never jump. Skipped under reduced motion. Time runs evenly:
 * give each keyframe its own `easing`, since one curve over all of them squeezes the first part.
 */
export function playMoment(
  el: HTMLElement,
  keyframes: Keyframe[],
  options: MomentOptions = {},
): Animation | null {
  if (typeof el.animate !== "function" || prefersReducedMotion()) {
    options.onFinish?.();
    return null;
  }
  const moving = isInMoment(el);
  const frames = moving
    ? [{ ...keyframes[0], transform: getComputedStyle(el).transform }, ...keyframes.slice(1)]
    : keyframes;
  cancelMoments(el);
  const duration = options.durationMs ?? readMotionDurationMs(el, "moment");
  const delay = moving ? 0 : (options.delayMs ?? 0);
  const animation = el.animate(frames, {
    id: MOMENT_ID,
    duration,
    delay,
  });
  bindAnimationFinish(animation, duration + delay, options.onFinish);
  return animation;
}
