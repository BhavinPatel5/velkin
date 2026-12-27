import type { VuButton } from "../../button/button.js";
import {
  prefersReducedMotion,
  readMotionDurationMs,
  readMotionEasing,
} from "../../internals/utils/motion.js";

const GLIDE_ID = "vu-pressed-glide";

/** A span along the group's axis, in viewport px. */
type Span = { start: number; size: number };

const surfaceOf = (button: VuButton): HTMLElement | null =>
  button.shadowRoot?.querySelector<HTMLElement>('[part="base"]') ?? null;

/** The background colour an element is heading for, also while its transition still runs. */
function settledBackground(el: HTMLElement): string {
  for (const a of el.getAnimations?.() ?? []) {
    if ((a as CSSTransition).transitionProperty !== "background-color") continue;
    const end = (a.effect as KeyframeEffect).getKeyframes().at(-1);
    if (end) return String(end["backgroundColor"]);
  }
  return getComputedStyle(el).backgroundColor;
}

/**
 * Moves the pressed background from one member to the next. Every button paints its own part of the
 * same travelling block, so it passes under the labels and keeps the group's rounded ends.
 */
export class PressedGlide {
  private _run: { animation: Animation; from: Span; to: Span } | null = null;

  private _spanOf(button: VuButton, vertical: boolean): Span {
    const r = button.getBoundingClientRect();
    return vertical ? { start: r.top, size: r.height } : { start: r.left, size: r.width };
  }

  /** Where the block is now, when a glide is still running. */
  private _live(): Span | null {
    const run = this._run;
    const progress = run?.animation.effect?.getComputedTiming().progress;
    if (!run || run.animation.playState !== "running" || typeof progress !== "number") return null;
    const mix = (a: number, b: number) => a + (b - a) * progress;
    return {
      start: mix(run.from.start, run.to.start),
      size: mix(run.from.size, run.to.size),
    };
  }

  /** Call before the selection changes; call the returned function once the buttons have updated. */
  capture(
    buttons: readonly VuButton[],
    previous: VuButton | undefined,
    next: VuButton,
    vertical: boolean,
  ): () => void {
    const surface = surfaceOf(next);
    if (!previous || typeof surface?.animate !== "function" || prefersReducedMotion()) {
      return () => {};
    }
    const from = this._live() ?? this._spanOf(previous, vertical);
    for (const b of buttons) {
      for (const a of surfaceOf(b)?.getAnimations?.() ?? []) if (a.id === GLIDE_ID) a.cancel();
    }
    this._run = null;
    const idle = settledBackground(surface);

    return () => {
      const to = this._spanOf(next, vertical);
      const fill = settledBackground(surface);
      /* The hover tint of a pressed button is a second layer: keep it on top. */
      const tint = getComputedStyle(surface).backgroundImage;
      const timing = {
        id: GLIDE_ID,
        duration: readMotionDurationMs(surface, "normal"),
        easing: readMotionEasing(surface, "interactive"),
      };
      for (const button of buttons) {
        const el = surfaceOf(button);
        if (!el) continue;
        const own = this._spanOf(button, vertical);
        const border = vertical ? el.clientTop : el.clientLeft;
        const top = button === next && tint && tint !== "none" ? tint : "";
        const frame = (span: Span): Keyframe => {
          const at = `${span.start - own.start - border}px`;
          return {
            backgroundColor: button === next ? idle : settledBackground(el),
            backgroundImage: `${top && `${top}, `}linear-gradient(${fill}, ${fill})`,
            backgroundRepeat: `${top && "repeat, "}no-repeat`,
            backgroundSize: `${top && "auto, "}${vertical ? `100% ${span.size}px` : `${span.size}px 100%`}`,
            backgroundPosition: `${top && "0 0, "}${vertical ? `0 ${at}` : `${at} 0`}`,
          };
        };
        const frames = [frame(from), frame(to)];
        const animation = el.animate(frames, timing);
        if (button === next) this._run = { animation, from, to };
      }
    };
  }
}
