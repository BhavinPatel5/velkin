import type { LitElement, ReactiveController } from "lit";
import {
  isExpressiveMotion,
  readMotionDurationMs,
  readMotionEasing,
} from "../../internals/utils/motion.js";

/**
 * Fills a meter from empty the first time it is seen, part after part, in expressive themes. The
 * final fill is always what is rendered, so a server page or a missing observer just shows it.
 */
export class MeterEntrance implements ReactiveController {
  private _done = false;
  private _observer: IntersectionObserver | undefined;

  constructor(private readonly host: LitElement) {
    /* Server-rendered: people may have seen it already. */
    this._done = !!host.shadowRoot;
    host.addController(this);
  }

  hostConnected(): void {
    if (this.host.hasUpdated && !this._done) this._watch();
  }

  hostUpdated(): void {
    if (!this._done && !this._observer) this._watch();
  }

  hostDisconnected(): void {
    this._observer?.disconnect();
    this._observer = undefined;
  }

  private _watch(): void {
    const box = this.host.getBoundingClientRect();
    /* In view already: start before the first paint, so that the final fill does not flash. */
    if (box.width > 0 && box.bottom > 0 && box.top < window.innerHeight) return this._play();
    if (typeof IntersectionObserver === "undefined") return;
    this._observer = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) this._play();
    });
    this._observer.observe(this.host);
  }

  private _play(): void {
    this._done = true;
    this.hostDisconnected();
    const { host } = this;
    if (!isExpressiveMotion(host)) return;
    const root = host.shadowRoot!;
    const total = readMotionDurationMs(host, "moment");
    const easeOut = readMotionEasing(host, "interactive");
    const rtl = getComputedStyle(host).direction === "rtl";
    const fill = root.querySelector<HTMLElement>('[part="fill"]');
    fill?.animate?.([{ translate: rtl ? "100%" : "-100%" }, {}], {
      duration: total,
      easing: easeOut,
    });

    /* One front runs over the parts: each starts when the one before it is full. */
    const segments = [...root.querySelectorAll<HTMLElement>('[part="segment"]')];
    const widths = segments.map((el) => el.offsetWidth);
    const sum = widths.reduce((a, b) => a + b, 0) || 1;
    let delay = 0;
    segments.forEach((el, i) => {
      const duration = (total * widths[i]!) / sum;
      el.animate?.(
        [{ clipPath: rtl ? "inset(0 0 0 100%)" : "inset(0 100% 0 0)" }, { clipPath: "inset(0)" }],
        {
          duration,
          delay,
          fill: "backwards",
          easing: i === segments.length - 1 ? easeOut : "linear",
        },
      );
      delay += duration;
    });
    if (!segments.length) return;
    /* The empty track shows under the parts to come, and leaves the gaps between them open. */
    const empty = { backgroundColor: "var(--meter-track-bg)" };
    root
      .querySelector<HTMLElement>('[part="track"]')
      ?.animate?.([empty, { ...empty, offset: 0.8 }, { backgroundColor: "transparent" }], {
        duration: total,
      });
  }
}
