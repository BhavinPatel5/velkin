import { canUseResizeObserver } from "../../internals/utils/env.js";
import { getDeepActiveElement, isComposedWithin } from "../../internals/utils/focus.js";
import { HorizontalSwipe } from "../../internals/utils/swipe.js";
import type { VuListitemSwipeSide } from "../list-item.types.js";

/** Share of the pull that still moves the row once its actions are fully out. */
const OVERPULL = 0.2;

export type ListItemSwipeHost = HTMLElement & {
  readonly renderRoot: HTMLElement | DocumentFragment;
  /** Side whose actions are out, `""` when closed or not allowed. */
  readonly _swipeSide: VuListitemSwipeSide | "";
  readonly _canSwipe: boolean;
  _setSwipeOpen(side: VuListitemSwipeSide | ""): void;
};

/** Moves a list row aside to uncover the actions slotted at its start or end. */
export class ListItemSwipe {
  private readonly _gesture = new HorizontalSwipe({
    canStart: () => this._host._canSwipe,
    onMove: (dx) => this._drag(dx),
    onEnd: (dx, projected) => this._release(dx, projected),
    onCancel: () => this._rest(),
  });
  private _sizes: ResizeObserver | null = null;
  private _observed: HTMLElement | null = null;

  constructor(private readonly _host: ListItemSwipeHost) {}

  /** After each render: follow the row, and rest where the open side says. */
  update(): void {
    this._gesture.attach(this._host._canSwipe ? this._row : null);
    if (!this._gesture.active) this._rest();
    this._observe(this._area(this._host._swipeSide));
  }

  disconnect(): void {
    this._gesture.detach();
    this._observe(null);
  }

  /** Moves focus to the first action of a side. */
  focusActions(side: VuListitemSwipeSide): void {
    const slot = this._area(side)?.querySelector("slot");
    const first = slot?.assignedElements({ flatten: true })[0];
    if (first instanceof HTMLElement) first.focus({ preventScroll: true });
  }

  /** True while focus is on one of the actions. */
  get hasFocus(): boolean {
    const active = getDeepActiveElement(document);
    return (["start", "end"] as const).some((side) => {
      const area = this._area(side);
      return !!area && isComposedWithin(area, active);
    });
  }

  private get _row(): HTMLElement | null {
    return this._host.renderRoot.querySelector<HTMLElement>('[part="base"]');
  }

  private _area(side: VuListitemSwipeSide | ""): HTMLElement | null {
    if (!side) return null;
    return this._host.renderRoot.querySelector<HTMLElement>(`[part="swipe-${side}"]`);
  }

  private _width(side: VuListitemSwipeSide | ""): number {
    return this._area(side)?.offsetWidth ?? 0;
  }

  private get _dir(): number {
    return getComputedStyle(this._host).direction === "rtl" ? -1 : 1;
  }

  /** Resting offset toward the end of the line: positive uncovers the start actions. */
  private get _resting(): number {
    const side = this._host._swipeSide;
    return this._width(side) * (side === "end" ? -1 : 1);
  }

  private _place(offset: number): void {
    const row = this._row;
    if (!row) return;
    if (offset) row.style.setProperty("--li-swipe-x", `${offset}px`);
    else row.style.removeProperty("--li-swipe-x");
  }

  private _rest(): void {
    const row = this._row;
    if (!row || (!this._host._swipeSide && !row.style.getPropertyValue("--li-swipe-x"))) return;
    row.classList.remove("swiping");
    this._place(this._resting);
  }

  private _drag(dx: number): void {
    const offset = this._resting + dx * this._dir;
    const limit = this._width(offset > 0 ? "start" : "end");
    const over = Math.max(0, Math.abs(offset) - limit);
    this._row?.classList.add("swiping");
    /* No actions on that side: the row stays put. */
    this._place(
      limit ? Math.sign(offset) * (Math.min(Math.abs(offset), limit) + over * OVERPULL) : 0,
    );
  }

  private _release(dx: number, projected: number): void {
    const end = this._resting + projected * this._dir;
    const side = end > 0 ? "start" : "end";
    const current = this._host._swipeSide;
    const width = this._width(side);
    /* A swipe that starts from open actions closes them; it never runs on to the other side. */
    const opens = width > 0 && Math.abs(end) > width / 2 && (!current || current === side);
    this._row?.classList.remove("swiping");
    this._host._setSwipeOpen(opens ? side : "");
    this._place(this._resting);
  }

  private _observe(area: HTMLElement | null): void {
    if (area === this._observed) return;
    this._sizes?.disconnect();
    this._observed = area;
    if (!area || !canUseResizeObserver()) return;
    this._sizes ??= new ResizeObserver(() => this._rest());
    this._sizes.observe(area);
  }
}
