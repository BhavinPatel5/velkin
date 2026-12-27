import {
  prefersReducedMotion,
  readMotionDurationMs,
  readMotionEasing,
} from "../../internals/utils/motion.js";

const ENTER_ID = "vu-reaction-enter";
const MOVE_ID = "vu-reaction-move";

/**
 * Remembers where each reaction sits: when one is added or removed the others glide to their new
 * places and the new one pops in. The first set shows without motion.
 */
export class ReactionRowMotion {
  private _places: Map<HTMLElement, { x: number; y: number }> | null = null;
  private _sizes: ResizeObserver | null = null;
  private _run = 0;

  /** Follows `row`, whose size changes whenever a reaction grows, e.g. with its count. */
  connect(row: HTMLElement, items: () => HTMLElement[]): void {
    this.disconnect();
    this.remember(items());
    if (typeof ResizeObserver === "undefined") return;
    this._sizes = new ResizeObserver(() => this.remember(items()));
    this._sizes.observe(row);
  }

  disconnect(): void {
    this._run += 1;
    this._sizes?.disconnect();
    this._sizes = null;
    this._places = null;
  }

  /** Offsets ignore running animations, unlike client rects. */
  remember(items: HTMLElement[]): void {
    this._places = new Map(items.map((el) => [el, { x: el.offsetLeft, y: el.offsetTop }]));
  }

  /** Call once the set has changed. Waits for new reactions to render: until then they are empty. */
  async play(items: HTMLElement[]): Promise<void> {
    const before = this._places;
    if (!before) return;
    const run = ++this._run;
    await Promise.all(
      items.map((el) => (el as { updateComplete?: Promise<unknown> }).updateComplete),
    );
    if (run !== this._run || !this._places) return;
    this.remember(items);
    if (prefersReducedMotion()) return;
    for (const el of items) {
      if (typeof el.animate !== "function") continue;
      const old = before.get(el);
      if (!old) {
        el.animate([{ opacity: 0, scale: "0.6" }, {}], {
          id: ENTER_ID,
          duration: readMotionDurationMs(el, "normal"),
          easing: readMotionEasing(el, "pop"),
        });
        continue;
      }
      const moving = (el.getAnimations?.() ?? []).filter((a) => a.id === MOVE_ID);
      const live = moving.length ? new DOMMatrixReadOnly(getComputedStyle(el).transform) : null;
      for (const a of moving) a.cancel();
      const x = old.x + (live?.e ?? 0) - el.offsetLeft;
      const y = old.y + (live?.f ?? 0) - el.offsetTop;
      if (Math.abs(x) < 0.5 && Math.abs(y) < 0.5) continue;
      el.animate([{ transform: `translate(${x}px, ${y}px)` }, { transform: "none" }], {
        id: MOVE_ID,
        duration: readMotionDurationMs(el, "normal"),
        easing: readMotionEasing(el, "interactive"),
      });
    }
  }
}
