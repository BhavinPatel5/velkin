import {
  bindAnimationFinish,
  prefersReducedMotion,
  readMotionDurationMs,
  readMotionEasing,
} from "./motion.js";

/** Default delay between consecutive items (ms). */
export const STAGGER_STEP_MS = 30;
/** Default cap on the whole choreography: last item's delay + its duration (ms). */
export const STAGGER_MAX_TOTAL_MS = 400;

/**
 * Options for {@link staggerEnter} / {@link staggerExit}: speeddial rows, menu items, card grids.
 * Animates `opacity` + `transform` only; reduced motion skips the animation entirely.
 */
export interface StaggerOptions {
  /** Element whose theme tokens apply. Default: the first item. */
  scope?: Element | null;
  /** Delay between items (ms). Default {@link STAGGER_STEP_MS} (30). */
  stepMs?: number;
  /**
   * Cap on total time (last delay + per-item duration). The step shrinks so long lists finish
   * in time. Default {@link STAGGER_MAX_TOTAL_MS} (400).
   */
  maxTotalMs?: number;
  /** Per-item duration (ms). Default: `--vu-duration-normal` (enter) / `--vu-duration-exit` (exit). */
  durationMs?: number;
  /** Easing. Default: theme enter (`--vu-ease-out-fluid`) / exit (`--vu-ease-in-out-cubic`). */
  easing?: string;
  /**
   * Offset each item travels from (enter) or toward (exit), in px. Point it away from the
   * trigger: e.g. `{ y: 8 }` for a speeddial opening upward. Default `{ y: 4 }`.
   */
  offset?: { x?: number; y?: number };
  /** Scale at the hidden end. Default `0.96`. */
  scale?: number;
  /** Custom hidden-state keyframe (replaces `offset` / `scale`). Opacity defaults to 0. */
  hiddenFrame?: Keyframe;
  /** Play the list last-to-first. Default: `false` for enter, `true` for exit. */
  reverse?: boolean;
  /** Runs once after the last item finishes (or immediately when skipped). */
  onFinish?: () => void;
}

/**
 * Per-item delays (ms) for `count` items: `stepMs` apart, with the step shrunk so the last
 * delay plus `durationMs` stays within `maxTotalMs`.
 */
export function staggerDelays(
  count: number,
  options: { stepMs?: number; maxTotalMs?: number; durationMs?: number } = {},
): number[] {
  if (count <= 0) return [];
  const step = Math.max(0, options.stepMs ?? STAGGER_STEP_MS);
  const duration = Math.max(0, options.durationMs ?? 0);
  const maxTotal = options.maxTotalMs ?? STAGGER_MAX_TOTAL_MS;
  const spreadBudget = Math.max(0, maxTotal - duration);
  const effectiveStep = count > 1 ? Math.min(step, spreadBudget / (count - 1)) : 0;
  return Array.from({ length: count }, (_, i) => Math.round(i * effectiveStep));
}

/** Where a wave starts: an end, the middle, or an item index. */
export type WaveOrigin = "start" | "end" | "center" | number;

/**
 * Delays (ms) by item index for a wave that spreads from `origin` to its neighbours. Steps and
 * the total cap work as in {@link staggerDelays}.
 */
export function waveDelays(
  count: number,
  origin: WaveOrigin = "start",
  options: { stepMs?: number; maxTotalMs?: number; durationMs?: number } = {},
): number[] {
  if (count <= 0) return [];
  const last = count - 1;
  const from =
    origin === "start" ? 0 : origin === "end" ? last : origin === "center" ? last / 2 : origin;
  const distances = Array.from({ length: count }, (_, i) => Math.floor(Math.abs(i - from)));
  const steps = staggerDelays(Math.max(...distances) + 1, options);
  return distances.map((d) => steps[d] ?? 0);
}

const STAGGER_ANIMATION_ID = "vu-stagger";

/** Cancels stagger animations on one element (including a held exit). */
export function cancelStagger(element: Element): void {
  for (const anim of element.getAnimations?.() ?? []) {
    if (anim.id === STAGGER_ANIMATION_ID) anim.cancel();
  }
}

function hiddenKeyframe(options: StaggerOptions): Keyframe {
  if (options.hiddenFrame) return { opacity: 0, ...options.hiddenFrame };
  const x = options.offset?.x ?? 0;
  const y = options.offset?.y ?? (options.offset?.x === undefined ? 4 : 0);
  const scale = options.scale ?? 0.96;
  return { opacity: 0, transform: `translate3d(${x}px, ${y}px, 0) scale(${scale})` };
}

function runStagger(
  elements: Iterable<Element>,
  phase: "enter" | "exit",
  options: StaggerOptions,
): Animation[] {
  const list = [...elements].filter((el) => typeof el.animate === "function");
  // A held exit (fill: both) would otherwise re-hide items once a later enter finishes.
  for (const el of list) cancelStagger(el);
  if (list.length === 0 || prefersReducedMotion()) {
    options.onFinish?.();
    return [];
  }
  const reverse = options.reverse ?? phase === "exit";
  const ordered = reverse ? [...list].reverse() : list;
  const scope = options.scope ?? ordered[0];
  const maxTotal = options.maxTotalMs ?? STAGGER_MAX_TOTAL_MS;
  const duration = Math.min(
    options.durationMs ?? readMotionDurationMs(scope, phase === "enter" ? "normal" : "exit"),
    maxTotal,
  );
  const easing = options.easing ?? readMotionEasing(scope, phase === "enter" ? "enter" : "exit");
  const delays = staggerDelays(ordered.length, {
    stepMs: options.stepMs,
    maxTotalMs: maxTotal,
    durationMs: duration,
  });
  const hidden = hiddenKeyframe(options);
  const shown: Keyframe = { opacity: 1, transform: "none" };
  const keyframes = phase === "enter" ? [hidden, shown] : [shown, hidden];

  const animations = ordered.map((el, i) =>
    el.animate(keyframes, {
      duration,
      delay: delays[i],
      easing,
      // Enter: hidden during the delay. Exit: stay hidden until the host removes / hides the items.
      fill: phase === "enter" ? "backwards" : "both",
      id: STAGGER_ANIMATION_ID,
    }),
  );
  const last = animations.at(-1);
  if (last) bindAnimationFinish(last, duration + (delays.at(-1) ?? 0), options.onFinish);
  return animations;
}

/** Staggers items in (first to last), each fading + settling from {@link StaggerOptions.offset}. */
export function staggerEnter(
  elements: Iterable<Element>,
  options: StaggerOptions = {},
): Animation[] {
  return runStagger(elements, "enter", options);
}

/** Staggers items out (last to first by default) toward {@link StaggerOptions.offset}. */
export function staggerExit(
  elements: Iterable<Element>,
  options: StaggerOptions = {},
): Animation[] {
  return runStagger(elements, "exit", options);
}
