import type { ReactiveController, ReactiveControllerHost } from "lit";

/** Marks that enter one after another, by where they are drawn. */
export interface ChartWave {
  /** Selector of the marks. */
  marks: string;
  /** Lower starts earlier; marks with the same number start together (a stack of bars). */
  order: (box: DOMRect, mark: SVGGraphicsElement, index: number) => number;
}

export interface ChartEnterOptions {
  /**
   * Gets `data-entering` while the entrance plays: `wave` when marks start one after another,
   * `whole` when the chart moves as one (calm themes, too many marks, no wave).
   */
  root: () => HTMLElement | null;
  /** The chart shows its real data at its real size. */
  ready: () => boolean;
  /** `false`: never play. */
  enabled?: () => boolean;
  wave?: () => ChartWave | null;
}

/** More marks than this move as one. */
export const MAX_WAVE = 200;
/** Time between two marks, and the longest the last one may wait (ms). */
const WAVE_STEP = 30;
const WAVE_SPREAD = 300;
/** Longest entrance after the last mark started; `--vu-duration-moment` in the default theme is 420. */
const SETTLE = 700;

/**
 * Plays a chart's entrance once, when it is first seen with data: before the first paint, or as its
 * edge scrolls in. The finished chart is always what is rendered, so nothing is hidden while it
 * waits (print, no observer). A chart people have already seen never plays (server-rendered in
 * view, or in view all at once after a jump).
 */
export class ChartEnterController implements ReactiveController {
  private done = false;
  private observer: IntersectionObserver | null = null;
  private timer: ReturnType<typeof setTimeout> | null = null;
  private delayed: SVGGraphicsElement[] = [];
  private readonly serverRendered: boolean;

  constructor(
    private readonly host: ReactiveControllerHost & HTMLElement,
    private readonly options: ChartEnterOptions,
  ) {
    /* A shadow root this early is declarative: the element was server-rendered. */
    this.serverRendered = !!host.shadowRoot;
    host.addController(this);
  }

  hostUpdated(): void {
    if (this.done || this.observer || !this.host.isConnected || !this.options.ready()) return;
    const reduced =
      typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced || this.options.enabled?.() === false) {
      this.done = true;
      return;
    }
    const box = this.host.getBoundingClientRect();
    if (box.height > 0 && box.bottom > 0 && box.top < window.innerHeight) {
      this.done = true;
      if (!this.serverRendered) this.play();
      return;
    }
    if (typeof IntersectionObserver === "undefined") {
      this.done = true;
      return;
    }
    this.observer = new IntersectionObserver((entries) => {
      const entry = entries.at(-1);
      if (!entry?.isIntersecting) return;
      this.done = true;
      this.stopWatching();
      const seen = entry.intersectionRect.height;
      if (seen <= Math.min(window.innerHeight / 4, entry.boundingClientRect.height / 2))
        this.play();
    });
    this.observer.observe(this.host);
  }

  hostDisconnected(): void {
    this.stopWatching();
    this.end();
  }

  /** Stop at the finished chart, e.g. when the data changes while the entrance still plays. */
  end(): void {
    if (this.timer) clearTimeout(this.timer);
    this.timer = null;
    this.options.root()?.removeAttribute("data-entering");
    for (const el of this.delayed) el.style.removeProperty("animation-delay");
    this.delayed = [];
  }

  private play(): void {
    const root = this.options.root();
    if (!root) return;
    root.setAttribute("data-entering", this.delay(root) ? "wave" : "whole");
    this.timer = setTimeout(() => this.end(), WAVE_SPREAD + SETTLE);
  }

  /** Gives each mark its start time; `false` when the chart should move as one. */
  private delay(root: HTMLElement): boolean {
    const wave = this.options.wave?.();
    if (!wave || Number(getComputedStyle(root).getPropertyValue("--vu-motion-amount")) !== 1) {
      return false;
    }
    const marks = [...root.querySelectorAll<SVGGraphicsElement>(wave.marks)];
    if (marks.length < 2 || marks.length > MAX_WAVE) return false;
    const at = marks.map((el, i) => Math.round(wave.order(el.getBBox(), el, i) * 10));
    const steps = [...new Set(at)].sort((a, b) => a - b);
    const step = Math.min(WAVE_STEP, WAVE_SPREAD / Math.max(1, steps.length - 1));
    const rank = new Map(steps.map((value, i) => [value, i]));
    marks.forEach((el, i) => {
      el.style.animationDelay = `${Math.round(rank.get(at[i]!)! * step)}ms`;
    });
    this.delayed = marks;
    return true;
  }

  private stopWatching(): void {
    this.observer?.disconnect();
    this.observer = null;
  }
}
