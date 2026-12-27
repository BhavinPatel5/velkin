import { drawMark } from "../../internals/styles/drawn-mark.css.js";
import { playMoment } from "../../internals/utils/moment.js";
import {
  isExpressiveMotion,
  prefersReducedMotion,
  readMotionDurationMs,
  readMotionEasing,
} from "../../internals/utils/motion.js";
import type { VuButtonStatus } from "../button.types.js";

const STATUS_ANIMATION_ID = "vu-button-status";
/** Sideways steps of a refused action, as in a shaken head. */
const SHAKE = ["-0.3em", "0.25em", "-0.15em"];

/** What the button showed before an update that changes `status` or `loading`. */
export interface ButtonStatusSnapshot {
  width: number;
  /** The spinner was in the middle, where the mark starts. */
  loading: boolean;
}

function animate(el: HTMLElement, frames: Keyframe[], timing: KeyframeAnimationOptions): void {
  el.animate(frames, { ...timing, id: STATUS_ANIMATION_ID });
}

function cancelStatusMotion(parts: (HTMLElement | null | undefined)[]): void {
  for (const el of parts) {
    for (const a of el?.getAnimations?.() ?? []) if (a.id === STATUS_ANIMATION_ID) a.cancel();
  }
}

/**
 * One movement from what `before` showed to the current state: the mark draws while it comes from
 * the spinner (or grows in place), the label returns and the width follows. Returns the new width.
 */
export function playButtonStatus(
  host: HTMLElement,
  before: ButtonStatusSnapshot,
  status: VuButtonStatus,
): number {
  const root = host.shadowRoot;
  const base = root?.querySelector<HTMLElement>('[part="base"]');
  const mark = root?.querySelector<HTMLElement>('[part="mark"]');
  const label = root?.querySelector<HTMLElement>('[part="label"]');
  cancelStatusMotion([host, mark, label]);
  const width = host.getBoundingClientRect().width;
  if (mark) drawMark(mark);
  if (typeof base?.animate !== "function" || prefersReducedMotion()) return width;

  /* Going back is faster than arriving. */
  const duration = readMotionDurationMs(host, mark ? "normal" : "fast");
  const easing = readMotionEasing(host, "interactive");
  if (before.width > 0 && Math.abs(before.width - width) >= 0.5) {
    animate(host, [{ inlineSize: `${before.width}px` }, { inlineSize: `${width}px` }], {
      duration,
      easing,
    });
    /* The label is only short of room until the width arrives: no ellipsis meanwhile. */
    if (label) animate(label, [{ textOverflow: "clip" }, { textOverflow: "clip" }], { duration });
  }
  if (before.loading && label) animate(label, [{ opacity: 0 }, {}], { duration, easing });
  if (!mark) return width;

  let from = "scale(0.5)";
  if (before.loading) {
    const [b, m] = [base.getBoundingClientRect(), mark.getBoundingClientRect()];
    from = `translateX(${b.left + b.width / 2 - (m.left + m.width / 2)}px)`;
  }
  animate(mark, [{ transform: from }, { transform: "none" }], {
    duration,
    easing: readMotionEasing(host, "pop"),
  });
  if (status === "error" && isExpressiveMotion(host)) {
    const ease = readMotionEasing(host, "exit");
    playMoment(base, [
      { transform: "none", easing: ease },
      ...SHAKE.map((x, i) => ({
        transform: `translateX(${x})`,
        offset: (i + 1) / (SHAKE.length + 1),
        easing: ease,
      })),
      { transform: "none" },
    ]);
  }
  return width;
}
