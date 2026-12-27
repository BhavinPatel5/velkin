import type { VuCheckbox } from "../../checkbox/checkbox.js";
import { prefersReducedMotion, readMotionDurationMs } from "../../internals/utils/motion.js";
import { waveDelays } from "../../internals/utils/stagger.js";

const DELAY = "--checkbox-wave-delay";
/** The last box starts within this time, however many there are. */
const MAX_SPREAD_MS = 200;

const timers = new WeakMap<Element, ReturnType<typeof setTimeout>>();

/** Lets boxes that are about to change together follow each other in reading order. */
export function waveBoxes(boxes: readonly VuCheckbox[]): void {
  if (prefersReducedMotion()) return;
  const delays = waveDelays(boxes.length, "start", { maxTotalMs: MAX_SPREAD_MS });
  boxes.forEach((box, i) => {
    clearTimeout(timers.get(box));
    box.style.removeProperty(DELAY);
    const delay = delays[i] ?? 0;
    if (!delay) return;
    box.style.setProperty(DELAY, `${delay}ms`);
    /* Later hovers and presses answer at once again. */
    const total = delay + readMotionDurationMs(box, "normal");
    timers.set(
      box,
      setTimeout(() => box.style.removeProperty(DELAY), total),
    );
  });
}
