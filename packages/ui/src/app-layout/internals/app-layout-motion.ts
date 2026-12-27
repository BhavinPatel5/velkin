import { resolveIsRtl } from "../../internals/utils/dir.js";
import {
  bindAnimationFinish,
  prefersReducedMotion,
  readMotionDurationMs,
  readMotionEasing,
} from "../../internals/utils/motion.js";
import type { VuSplitPane } from "../../split-pane/split-pane.js";
import type { VuAppLayoutPanel } from "../app-layout.types.js";

/** On the pane of a sliding panel: its closed track lets the panel show (app-layout.style.ts). */
const SLIDING = "data-sliding";

type Slide = { panel: HTMLElement; pane: VuSplitPane; animations: Animation[] };

/**
 * Slides a docked panel in and out. The new layout is in place at once, so the page is laid out
 * one time; it and the panel then travel there with `translate` only.
 */
export class PanelSlide {
  private readonly _running = new Map<VuAppLayoutPanel, Slide>();

  constructor(private readonly _root: () => ParentNode) {}

  /** Call before the render that opens or closes `name`, and the result once it is laid out. */
  capture(name: VuAppLayoutPanel, open: boolean): () => void {
    const panel = this._root()?.querySelector<HTMLElement>(`[part="${name}"]`);
    const content = this._root()?.querySelector<HTMLElement>('[part="content"]');
    const pane = panel?.parentElement as VuSplitPane | null | undefined;
    if (!panel || !content || !pane || prefersReducedMotion() || !panel.animate) return () => {};
    const sliding = this._running.has(name);
    const rtl = resolveIsRtl(panel);
    const pageEdge = () => content.getBoundingClientRect()[rtl ? "right" : "left"];
    const from = panel.getBoundingClientRect();
    const pageFrom = pageEdge();
    return () => {
      this.stop(name);
      /* A closed panel keeps the width it had: its track is zero wide. */
      if (!open) panel.style.inlineSize = `${from.width}px`;
      pane.setAttribute(SLIDING, open ? "open" : "close");
      const to = panel.getBoundingClientRect();
      const sign = rtl ? -1 : 1;
      const away = name === "sidebar" ? -to.width * sign : 0;
      /* Closed, the aside starts at the far edge already; the sidebar still covers the page. */
      const end = open ? 0 : away;
      const start =
        open && !sliding ? (name === "sidebar" ? away : to.width * sign) : from.left - to.left;
      const page = name === "sidebar" ? pageFrom - pageEdge() : 0;
      const divider = pane.shadowRoot?.querySelector<HTMLElement>('[part="divider"]');
      const duration = readMotionDurationMs(panel, open ? "normal" : "exit");
      const move = (el: HTMLElement, x: number, x2: number) =>
        el.animate([{ translate: `${x}px` }, { translate: `${x2}px` }], {
          duration,
          easing: readMotionEasing(panel, "interactive"),
          fill: "forwards",
        });
      const slide: Slide = { panel, pane, animations: [move(panel, start, end)] };
      if (Math.abs(page) >= 1) slide.animations.push(move(content, page, 0));
      if (divider) slide.animations.push(move(divider, name === "sidebar" ? page : start, 0));
      this._running.set(name, slide);
      bindAnimationFinish(slide.animations[0]!, duration, () => this.stop(name));
    };
  }

  /** Puts everything at rest, as after a slide. */
  stop(name: VuAppLayoutPanel): void {
    const slide = this._running.get(name);
    if (!slide) return;
    this._running.delete(name);
    for (const a of slide.animations) a.cancel();
    slide.panel.style.inlineSize = "";
    slide.pane.removeAttribute(SLIDING);
  }

  stopAll(): void {
    this.stop("sidebar");
    this.stop("aside");
  }
}
