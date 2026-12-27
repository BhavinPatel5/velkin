import {
  bindAnimationFinish,
  parseDurationMs,
  prefersReducedMotion,
  readMotionDurationMs,
  readMotionEasing,
} from "../../internals/utils/motion.js";

/** On the dots while the mark shows in place of the active dot. */
const ATTR = "data-stretching";

/** A box inside the row of dots, px from its top left corner. */
type Box = { left: number; top: number; right: number; bottom: number };

const between = (a: number, b: number, t: number): number => a + (b - a) * t;
const around = (a: Box, b: Box): Box => ({
  left: Math.min(a.left, b.left),
  top: Math.min(a.top, b.top),
  right: Math.max(a.right, b.right),
  bottom: Math.max(a.bottom, b.bottom),
});
/** Dots that wrapped onto another line have no straight way between them. */
const inLine = (a: Box, b: Box): boolean =>
  Math.abs(a.top - b.top) < 1 || Math.abs(a.left - b.left) < 1;

/**
 * The active dot stretches towards the next one with the finger, and flows over to it with the
 * slides. One layer over the row of dots is clipped to the shape, so no dot changes its size.
 */
export class CarouselDotsMotion {
  private _active: Element | null = null;
  private _drag: { row: DOMRect; from: Box; to: Box } | null = null;
  private _dragStep = 0;
  private _flow: Animation | null = null;

  constructor(private readonly _root: () => ParentNode) {}

  /** `progress` is the part of the way to the dot `step` (1 or -1) places further, 0 to 1. */
  stretch(step: number, progress: number): void {
    const mark = this._mark();
    if (!mark || prefersReducedMotion()) return;
    if (!this._drag || this._dragStep !== step) {
      this._dragStep = step;
      const dots = this._dots();
      const from = dots.findIndex((dot) => dot.matches('[part~="dot-active"]'));
      const next = dots[from + step];
      if (!next) {
        this.stop();
        return;
      }
      const row = mark.getBoundingClientRect();
      this._drag = { row, from: this._box(dots[from]!, row), to: this._box(next, row) };
    }
    const { row, from, to } = this._drag;
    if (!inLine(from, to)) return;
    this._flow?.cancel();
    this._flow = null;
    const reach: Box = {
      left: between(from.left, to.left, progress),
      top: between(from.top, to.top, progress),
      right: between(from.right, to.right, progress),
      bottom: between(from.bottom, to.bottom, progress),
    };
    mark.style.clipPath = this._clip(around(from, reach), row);
    mark.parentElement!.setAttribute(ATTR, "");
  }

  /** After a render without a drag. `flow` is false when the active dot changed without a slide. */
  settle(flow: boolean, track: HTMLElement | null): void {
    const mark = this._mark();
    const from = this._active;
    const active = this._root().querySelector('[part~="dot-active"]');
    this._active = active;
    this._drag = null;
    const stretched = !!mark?.parentElement!.hasAttribute(ATTR);
    if (from === active && !(stretched && flow)) return;
    if (!mark || !active || !from?.isConnected || !flow) {
      this.stop();
      return;
    }
    const duration = this._durationMs(track);
    if (!duration || prefersReducedMotion() || typeof mark.animate !== "function") {
      this.stop();
      return;
    }
    const row = mark.getBoundingClientRect();
    const [start, end] = [this._box(from, row), this._box(active, row)];
    if (!inLine(start, end)) {
      this.stop();
      return;
    }
    const clipPath = stretched ? getComputedStyle(mark).clipPath : this._clip(start, row);
    this._flow?.cancel();
    const easing = readMotionEasing(mark, "interactive");
    const flowing = mark.animate(
      [
        { clipPath, easing },
        ...(from === active
          ? []
          : [{ clipPath: this._clip(around(start, end), row), easing, offset: 0.45 }]),
        { clipPath: this._clip(end, row) },
      ],
      { duration, fill: "forwards" },
    );
    this._flow = flowing;
    mark.parentElement!.setAttribute(ATTR, "");
    bindAnimationFinish(flowing, duration, () => {
      if (this._flow === flowing) this.stop();
    });
  }

  stop(): void {
    this._flow?.cancel();
    this._flow = null;
    const mark = this._mark();
    if (!mark) return;
    mark.style.removeProperty("clip-path");
    mark.parentElement!.removeAttribute(ATTR);
  }

  private _mark(): HTMLElement | null {
    return this._root()?.querySelector<HTMLElement>(".dot-mark") ?? null;
  }

  private _dots(): Element[] {
    return [...this._root().querySelectorAll('[part~="dot"]')];
  }

  /** The visible dot in the middle of its button. */
  private _box(dot: Element, row: DOMRect): Box {
    const rect = dot.getBoundingClientRect();
    const style = getComputedStyle(dot, "::before");
    const x = (Number.parseFloat(style.width) || rect.width) / 2;
    const y = (Number.parseFloat(style.height) || rect.height) / 2;
    const [left, top] = [
      rect.left + rect.width / 2 - row.left,
      rect.top + rect.height / 2 - row.top,
    ];
    return { left: left - x, top: top - y, right: left + x, bottom: top + y };
  }

  private _clip(box: Box, row: DOMRect): string {
    const px = (value: number): string => `${value.toFixed(2)}px`;
    const { left, top, right, bottom } = box;
    return `inset(${px(top)} ${px(row.width - right)} ${px(row.height - bottom)} ${px(left)} round 99px)`;
  }

  /** As long as the slides take, also when the host sets its own `--carousel-duration`. */
  private _durationMs(track: HTMLElement | null): number {
    const own = track ? getComputedStyle(track).transitionDuration : "";
    return own ? parseDurationMs(own.split(",")[0]!) : readMotionDurationMs(track, "slow");
  }
}
