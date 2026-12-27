import { canUseResizeObserver } from "../../internals/utils/env.js";
import { flipLayout } from "../../internals/utils/flip-layout.js";
import { prefersReducedMotion } from "../../internals/utils/motion.js";
import { staggerEnter } from "../../internals/utils/stagger.js";

/** Longer lists change at once. */
const MAX_ROWS = 50;
/** More rows than this at once is new content (a filter, a next page), not an edit. */
const MAX_CHANGED = 5;

/**
 * Rows make room for one that is added and close the gap of one that is removed. The app owns the
 * rows, so the list only hears of a change afterwards: it remembers where each row was.
 */
export class ListRoom {
  private _tops = new Map<HTMLElement, number>();
  private _observer: ResizeObserver | null = null;

  constructor(
    private readonly _list: HTMLElement,
    private readonly _rows: () => HTMLElement[],
  ) {}

  observe(surface: Element | null): void {
    if (this._observer || !surface || !canUseResizeObserver()) return;
    this._observer = new ResizeObserver(() => {
      this._tops = this._measure();
    });
    this._observer.observe(surface);
  }

  disconnect(): void {
    this._observer?.disconnect();
    this._observer = null;
    this._tops.clear();
  }

  /** Call after rows came or went. */
  rowsChanged(): void {
    const before = this._tops;
    /* Nothing measured yet: the first rows, which do not play. */
    if (!before.size) return;
    const now = (this._tops = this._measure());
    if (!now.size || prefersReducedMotion() || document.readyState === "loading") return;
    const rows = [...now.keys()];
    const kept = rows.filter((row) => before.has(row));
    const added = rows.filter((row) => !before.has(row));
    const removed = before.size - kept.length;
    const changed = added.length + removed;
    if (!kept.length || !changed || changed > MAX_CHANGED) return;
    const moved = kept.filter((row) => before.get(row) !== now.get(row));
    /* Rows swapped at the ends while the others stay put: a virtual list that scrolls. */
    if (added.length && removed && !moved.length) return;
    this._glide(moved, (row) => before.get(row)! - now.get(row)!);
    staggerEnter(added, { scope: this._list, scale: 1 });
  }

  /** Puts the rows back where they were for a moment, so that the shared FLIP can start there. */
  private _glide(rows: HTMLElement[], offset: (row: HTMLElement) => number): void {
    if (!rows.length) return;
    const own = rows.map((row) => row.style.translate);
    for (const row of rows) row.style.translate = `0 ${offset(row)}px`;
    flipLayout(
      rows,
      () => {
        rows.forEach((row, i) => {
          row.style.translate = own[i]!;
          if (!row.getAttribute("style")) row.removeAttribute("style");
        });
      },
      { scope: this._list, easing: "interactive" },
    );
  }

  /** Layout positions inside the list: a row that is still gliding counts where it will end. */
  private _measure(): Map<HTMLElement, number> {
    const rows = this._rows();
    if (rows.length > MAX_ROWS) return new Map();
    const top = this._list.offsetTop;
    return new Map(
      rows.map((row) => [row, row.offsetTop - (row.offsetParent === this._list ? 0 : top)]),
    );
  }
}
