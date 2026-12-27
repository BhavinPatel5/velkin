import { drawMark } from "../../internals/styles/drawn-mark.css.js";
import { playMoment } from "../../internals/utils/moment.js";
import { readMotionDurationMs, readMotionEasing } from "../../internals/utils/motion.js";

/**
 * A step was just done: what its node showed stays for `waitMs` (while the line fills), then gives
 * way to the mark. The step itself is done from the start; only the paint takes its time.
 */
export function playStepDone(node: HTMLElement | null | undefined, waitMs: number): void {
  const before = node?.querySelector<HTMLElement>(".before");
  const mark = node?.querySelector<HTMLElement>(".checked-icon");
  if (!node || !before || !mark) return;
  const leaveMs = readMotionDurationMs(node, "fast");
  const total = waitMs + leaveMs;
  const shown = { visibility: "visible", opacity: 1, transform: "none" };
  playMoment(
    before,
    [
      shown,
      { ...shown, offset: waitMs / total, easing: readMotionEasing(node, "interactive") },
      { visibility: "visible", opacity: 0, transform: "scale(0.6)" },
    ],
    { durationMs: total },
  );
  if (mark.querySelector(".drawn-mark")) {
    node.style.setProperty("--steps-mark-delay", `${waitMs}ms`);
    drawMark(mark);
    return;
  }
  /* An icon of the app cannot be drawn like a line, so it grows into place. */
  const growMs = readMotionDurationMs(node, "slow");
  const hidden = { opacity: 0, transform: "scale(0.6)" };
  playMoment(
    mark,
    [
      hidden,
      { ...hidden, offset: waitMs / (waitMs + growMs), easing: readMotionEasing(node, "pop") },
      { opacity: 1, transform: "none" },
    ],
    { durationMs: waitMs + growMs },
  );
}
