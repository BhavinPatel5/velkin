import {
  isExpressiveMotion,
  readMotionDurationMs,
  readMotionEasing,
} from "../../internals/utils/motion.js";
import { cancelMoments, isInMoment, playMoment } from "../../internals/utils/moment.js";
import { clearSparkBurst, sparkBurst } from "../../internals/utils/spark-burst.js";
import { waveDelays } from "../../internals/utils/stagger.js";

/** Cap on a wave with many icons: last delay plus one hop (ms). */
const WAVE_MAX_MS = 720;

function wave(scope: Element, count: number): number[] {
  return waveDelays(count, "start", {
    stepMs: readMotionDurationMs(scope, "step"),
    durationMs: readMotionDurationMs(scope, "moment"),
    maxTotalMs: WAVE_MAX_MS,
  });
}

/** Fill delay per icon: new icons fill outward, dropped ones drain back in half the time. */
export function centreFillDelays(
  scope: Element,
  count: number,
  previous: number,
  next: number,
): number[] {
  if (!isExpressiveMotion(scope)) return [];
  const before = Math.min(count, Math.ceil(previous));
  const delays = new Array<number>(count).fill(0);
  if (next > previous) {
    const first = Math.floor(previous);
    wave(scope, next - first).forEach((ms, i) => (delays[first + i] = ms));
  } else {
    wave(scope, before - next).forEach((ms, i) => (delays[before - 1 - i] = ms / 2));
  }
  return delays;
}

/** New icons hop in a wave; the chosen one dips, pops and throws sparks. Expressive only. */
export function playRatingMoment(
  glyphs: HTMLElement[],
  previous: number,
  next: number,
  rtl: boolean,
): void {
  const chosen = glyphs[next - 1];
  if (!chosen || !isExpressiveMotion(chosen)) return;
  const first = next > previous ? Math.floor(previous) : next - 1;
  const delays = wave(chosen, next - first);
  const tilt = rtl ? 1 : -1;

  glyphs.forEach((glyph, i) => {
    if (isInMoment(glyph)) return;
    if (i >= next) {
      /* Dropped before its turn in the last wave: it must not hop or spark once empty. */
      cancelMoments(glyph);
      if (glyph.parentElement) clearSparkBurst(glyph.parentElement);
    } else if (i >= first && i < next - 1) {
      playMoment(
        glyph,
        [
          { transform: "none", easing: readMotionEasing(glyph, "interactive") },
          {
            transform: `translateY(-0.28em) rotate(${tilt * 10}deg)`,
            offset: 0.4,
            easing: readMotionEasing(glyph, "exit"),
          },
          { transform: "none" },
        ],
        { delayMs: delays[i - first] },
      );
    }
  });

  const delayMs = delays.at(-1) ?? 0;
  playMoment(
    chosen,
    [
      { transform: "none", easing: readMotionEasing(chosen, "interactive") },
      {
        transform: `scale(0.72) rotate(${tilt * 14}deg)`,
        offset: 0.22,
        easing: readMotionEasing(chosen, "pop"),
      },
      { transform: "none" },
    ],
    { delayMs },
  );
  const fill = chosen.querySelector(".fill");
  /* On the item, so the sparks do not shrink and turn with the popping icon. */
  sparkBurst(chosen.parentElement ?? chosen, {
    delayMs,
    color: fill ? getComputedStyle(fill).color : undefined,
  });
}
