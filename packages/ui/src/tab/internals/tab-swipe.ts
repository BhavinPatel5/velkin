import {
  prefersReducedMotion,
  readEnterDurationMs,
  readMotionEasing,
} from "../../internals/utils/motion.js";
import { HorizontalSwipe } from "../../internals/utils/swipe.js";
import type { VuTabNormalizedItem, VuTabSwipeTarget } from "../tab.types.js";
import { tabIsRtl } from "./tab-keyboard.js";

/** Projected travel that changes the tab: this share of the area, but never more than the cap. */
const COMMIT_SHARE = 0.25;
const COMMIT_MAX_PX = 96;
/** The page follows the finger at half speed, and barely when there is no tab that way. */
const FOLLOW = 0.5;
const FOLLOW_END = 0.12;
/** Distance (px) the new page slides in from. */
const ENTER_PX = 32;

export type TabSwipeHost = HTMLElement & {
  swipeTarget: VuTabSwipeTarget;
  disabled: boolean;
  items: VuTabNormalizedItem[];
  index: number;
  setSelectedIndex(index: number, source: HTMLElement | null): void;
  segmentAt(index: number): HTMLElement | null;
};

/** Changes the tab by swiping sideways over the pages it controls. */
export class TabSwipe {
  private readonly _gesture = new HorizontalSwipe({
    canStart: () => !this._host.disabled && this._host.items.length > 1,
    onMove: (dx) => this._follow(dx),
    onEnd: (dx, projected) => this._release(dx, projected),
    onCancel: () => this._settle(this._shift),
  });
  private _shift = 0;
  private _motion: Animation | null = null;

  constructor(private readonly _host: TabSwipeHost) {}

  /** Finds the page area again; it may have been rendered or replaced since. */
  connect(): void {
    const area = this._resolve();
    if (area !== this._gesture.element) this._stop();
    this._gesture.attach(area);
  }

  disconnect(): void {
    this._stop();
    this._gesture.detach();
  }

  private _resolve(): HTMLElement | null {
    const target = this._host.swipeTarget;
    if (!target) return null;
    if (typeof target !== "string") return target;
    try {
      const root = this._host.getRootNode() as Document | ShadowRoot;
      return root.querySelector<HTMLElement>(target) ?? document.querySelector<HTMLElement>(target);
    } catch {
      return null;
    }
  }

  /** Next enabled tab in the direction the page is pulled, or -1 at either end. */
  private _neighbour(dx: number): number {
    const { items, index } = this._host;
    const step = dx < 0 !== tabIsRtl(this._host) ? 1 : -1;
    for (let i = index + step; i >= 0 && i < items.length; i += step) {
      if (!items[i]!.disabled) return i;
    }
    return -1;
  }

  private _follow(dx: number): void {
    const area = this._gesture.element;
    if (!area || prefersReducedMotion()) return;
    this._motion?.cancel();
    this._motion = null;
    this._shift = dx * (this._neighbour(dx) < 0 ? FOLLOW_END : FOLLOW);
    area.style.translate = `${this._shift}px 0`;
  }

  private _release(dx: number, projected: number): void {
    const area = this._gesture.element;
    if (!area) return;
    const needed = Math.min(COMMIT_MAX_PX, area.clientWidth * COMMIT_SHARE);
    const next = this._neighbour(dx);
    const commits = next >= 0 && projected * dx > 0 && Math.abs(projected) > needed;
    if (!commits) {
      this._settle(this._shift);
      return;
    }
    this._host.setSelectedIndex(next, this._host.segmentAt(next));
    this._settle(dx < 0 ? ENTER_PX : -ENTER_PX, true);
  }

  /** Slides the area to its place from `from` px; a new page also fades in. */
  private _settle(from: number, fade = false): void {
    const area = this._gesture.element;
    this._stop();
    const duration = readEnterDurationMs(this._host);
    if (!area || !from || !duration || typeof area.animate !== "function") return;
    this._motion = area.animate(
      [
        { translate: `${from}px 0`, ...(fade ? { opacity: 0 } : {}) },
        { translate: "0 0", ...(fade ? { opacity: 1 } : {}) },
      ],
      { duration, easing: readMotionEasing(this._host, "enter") },
    );
  }

  private _stop(): void {
    this._motion?.cancel();
    this._motion = null;
    if (this._shift) this._gesture.element?.style.removeProperty("translate");
    this._shift = 0;
  }
}
