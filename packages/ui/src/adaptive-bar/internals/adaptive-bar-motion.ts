import { resolveIsRtl } from "../../internals/utils/dir.js";
import {
  bindAnimationFinish,
  prefersReducedMotion,
  readMotionDurationMs,
  readMotionEasing,
} from "../../internals/utils/motion.js";

/** Slot over the row: an item slides from there into the menu without taking any room. */
export const LEAVING_SLOT = "leaving";

type Place = { x: number; opacity: string };

/** What one measurement read, before any item was moved to the menu. */
export interface AdaptiveBarLayout {
  items: readonly HTMLElement[];
  rects: readonly DOMRect[];
  row: DOMRect;
  button: DOMRect;
  /** Room for the items; nothing slides unless this is what changed. */
  width: number;
  hidden: readonly HTMLElement[];
}

const middle = (r: DOMRect): number => r.left + r.width / 2;

/** Slides items to and from the "more" button. Only `translate` and `opacity`: widths stay true. */
export class AdaptiveBarMotion {
  private _shown = new Set<HTMLElement>();
  private _hidden = new Set<HTMLElement>();
  private _width = 0;
  private readonly _leaving = new Map<HTMLElement, Animation>();
  private readonly _entering = new Map<HTMLElement, Animation>();

  /** `store` puts an item into the menu for good. */
  constructor(private readonly _store: (item: HTMLElement) => void) {}

  /** Where leaving items are on screen; read before they go back into the row to be measured. */
  live(): Map<HTMLElement, Place> {
    return new Map(
      [...this._leaving.keys()].map((el) => [
        el,
        { x: middle(el.getBoundingClientRect()), opacity: getComputedStyle(el).opacity },
      ]),
    );
  }

  /** Places the hidden items and slides the ones that just changed sides. */
  apply(layout: AdaptiveBarLayout, live: Map<HTMLElement, Place>, instant: boolean): void {
    const { items, rects, row, button, width, hidden } = layout;
    const play =
      this._width > 0 &&
      width !== this._width &&
      !instant &&
      !prefersReducedMotion() &&
      typeof items[0]?.animate === "function";
    const hides = new Set(hidden);

    for (const el of hidden) {
      if (this._leaving.has(el) && !instant) el.slot = LEAVING_SLOT;
      else if (play && this._shown.has(el)) this._leave(el, rects[items.indexOf(el)]!, row, button);
      else this._store(el);
    }
    for (const el of [...this._leaving.keys()]) {
      if (instant || !hides.has(el)) this._cancel(this._leaving, el);
    }
    const back = items.filter((el) => !hides.has(el) && (live.has(el) || this._hidden.has(el)));
    if (play || live.size) {
      for (const el of back) this._enter(el, live.get(el) ?? { x: middle(button), opacity: "0" });
    }

    this._hidden = hides;
    this._shown = new Set(items.filter((el) => !hides.has(el)));
    this._width = width;
  }

  /** Ends every slide, e.g. when the menu opens and needs all its items. */
  flush(): void {
    for (const el of [...this._leaving.keys()]) {
      this._cancel(this._leaving, el);
      this._store(el);
    }
    for (const el of [...this._entering.keys()]) this._cancel(this._entering, el);
  }

  private _cancel(from: Map<HTMLElement, Animation>, el: HTMLElement): void {
    from.get(el)?.cancel();
    from.delete(el);
  }

  private _leave(el: HTMLElement, rect: DOMRect, row: DOMRect, button: DOMRect): void {
    const { opacity } = getComputedStyle(el);
    this._cancel(this._entering, el);
    el.slot = LEAVING_SLOT;
    const start = resolveIsRtl(el) ? row.right - rect.width / 2 : row.left + rect.width / 2;
    const duration = readMotionDurationMs(el, "exit");
    const slide = el.animate(
      [
        { translate: `${middle(rect) - start}px`, opacity },
        { translate: `${middle(button) - start}px`, opacity: 0 },
      ],
      { duration, easing: readMotionEasing(el, "interactive"), fill: "forwards" },
    );
    this._leaving.set(el, slide);
    bindAnimationFinish(slide, duration, () => {
      this._store(el);
      this._cancel(this._leaving, el);
    });
  }

  private _enter(el: HTMLElement, from: Place): void {
    this._cancel(this._entering, el);
    const x = from.x - middle(el.getBoundingClientRect());
    const duration = readMotionDurationMs(el, "normal");
    const slide = el.animate([{ translate: `${x}px`, opacity: from.opacity }, {}], {
      duration,
      easing: readMotionEasing(el, "interactive"),
    });
    this._entering.set(el, slide);
    bindAnimationFinish(slide, duration, () => this._entering.delete(el));
  }
}
