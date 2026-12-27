import { playMoment } from "./moment.js";
import { isExpressiveMotion, readMotionDurationMs, readMotionEasing } from "./motion.js";
import { waveDelays } from "./stagger.js";

/** Cap on either wave: last delay plus one hop (ms). */
const WAVE_MAX_MS = 720;

/** Cells rise in turn while the rest keep still. Expressive themes only. */
function wave(cells: HTMLElement[], rise: string, stepShare: number): void {
  const [first] = cells;
  if (!first || !isExpressiveMotion(first)) return;
  /* Codes read left to right in every page direction, as `cells` do. */
  const delays = waveDelays(cells.length, "start", {
    stepMs: readMotionDurationMs(first, "step") * stepShare,
    durationMs: readMotionDurationMs(first, "moment"),
    maxTotalMs: WAVE_MAX_MS,
  });
  cells.forEach((cell, i) => {
    playMoment(
      cell,
      [
        { transform: "none", easing: readMotionEasing(cell, "interactive") },
        {
          transform: `translateY(${rise})`,
          offset: 0.35,
          easing: readMotionEasing(cell, "pop"),
        },
        { transform: "none" },
      ],
      { delayMs: delays[i] },
    );
  });
}

/** A pasted or auto-filled code lands with a quick ripple. */
export function playCodeArrival(cells: HTMLElement[]): void {
  wave(cells, "0.2em", 0.5);
}

/** The accepted code waves from its first cell to its last. */
export function playCodeWave(cells: HTMLElement[]): void {
  wave(cells, "-0.35em", 1);
}
