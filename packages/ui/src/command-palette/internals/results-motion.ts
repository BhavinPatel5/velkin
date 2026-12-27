import {
  prefersReducedMotion,
  readMotionDurationMs,
  readMotionEasing,
} from "../../internals/utils/motion.js";

const MOVE_ID = "vu-result-move";

/** Longer lists change at once: measuring every row would be felt while typing. */
const MAX_ROWS = 60;

/**
 * Commands that stay in the results move to their new row. The rows are reused for other commands,
 * so places are kept by value.
 */
export class ResultsMotion {
  private _before: Map<string, number> | null = null;
  private _shown: readonly string[] = [];

  private _rows(list: HTMLElement): HTMLElement[] {
    return [...list.querySelectorAll<HTMLElement>(".option")];
  }

  /** Where the commands are now, before the results change; running moves count. */
  capture(list: HTMLElement | null | undefined): void {
    this._before = null;
    if (!list || this._shown.length > MAX_ROWS || prefersReducedMotion()) return;
    const view = list.getBoundingClientRect();
    const places = new Map<string, number>();
    this._rows(list).forEach((row, i) => {
      const r = row.getBoundingClientRect();
      const seen = r.bottom > view.top && r.top < view.bottom;
      if (seen && this._shown[i] !== undefined) places.set(this._shown[i]!, r.top);
    });
    this._before = places;
  }

  /** Call after every render with the commands on screen, in order. */
  play(list: HTMLElement | null | undefined, values: readonly string[]): void {
    const before = this._before;
    this._before = null;
    this._shown = values;
    if (!list || !before?.size || values.length > MAX_ROWS) return;
    const rows = this._rows(list);
    for (const row of rows) {
      for (const a of row.getAnimations?.() ?? []) if (a.id === MOVE_ID) a.cancel();
    }
    const tops = rows.map((row) => row.getBoundingClientRect().top);
    const timing = {
      id: MOVE_ID,
      duration: readMotionDurationMs(list, "fast"),
      easing: readMotionEasing(list, "interactive"),
    };
    rows.forEach((row, i) => {
      const dy = (before.get(values[i]!) ?? tops[i]!) - tops[i]!;
      if (Math.abs(dy) < 0.5) return;
      row.animate?.([{ transform: `translateY(${dy}px)` }, { transform: "none" }], timing);
    });
  }
}
