import {
  motionDurationMs,
  prefersReducedMotion,
  readMotionDurationMs,
} from "../../internals/utils/motion.js";
import type { VuDrawerSnapPoint } from "../drawer.types.js";

/** Scroll-view style deceleration (the standard value for normal scrolling). */
export const SHEET_DECELERATION = 0.998;

/** Movement (px) before a press becomes a drag, so taps on the grabber stay taps. */
export const SHEET_DRAG_HYSTERESIS = 6;

/** Release samples older than this (ms) do not count toward the release velocity. */
const VELOCITY_WINDOW_MS = 100;

/**
 * Where a release at `velocity` (px/s) would come to rest, relative to the release point.
 * Exponential-decay projection (not v²/2a): `(v / 1000) · d / (1 − d)`.
 */
export function projectRelease(velocity: number, deceleration = SHEET_DECELERATION): number {
  return ((velocity / 1000) * deceleration) / (1 - deceleration);
}

/** Progressive resistance past a boundary: the further you pull, the less the sheet follows. */
export function rubberband(overshoot: number, dimension: number, constant = 0.55): number {
  const d = Math.abs(overshoot);
  return (d * dimension * constant) / (dimension + constant * d);
}

/** Dismiss when the projected resting point is past half of the sheet's height. */
export function shouldDismissSheet(offset: number, velocity: number, height: number): boolean {
  if (height <= 0) return false;
  return offset + projectRelease(velocity) > height * 0.5;
}

/** CSS size of a snap point; fractions and percentages are of the window height. */
export function snapPointSize(point: VuDrawerSnapPoint): string {
  if (typeof point === "string") {
    const value = point.trim();
    return value.endsWith("%") ? `${Number.parseFloat(value) || 100}dvh` : value || "100dvh";
  }
  if (!(point > 0)) return "100dvh";
  return point <= 1 ? `${point * 100}dvh` : `${point}px`;
}

/** Index of the size nearest to `height`. */
export function nearestSnap(sizes: readonly number[], height: number): number {
  let best = 0;
  sizes.forEach((size, i) => {
    if (Math.abs(size - height) < Math.abs(sizes[best]! - height)) best = i;
  });
  return best;
}

/** Controls that must keep their own press behaviour instead of starting a sheet drag. */
const INTERACTIVE =
  "button, a[href], input, select, textarea, [role='button'], vu-button, vu-input, vu-dropdown";

export type SheetDragHost = {
  /** Drag only runs for bottom sheets. */
  readonly enabled: boolean;
  readonly panelElement?: HTMLElement | null;
  readonly persistent: boolean;
  /** Heights in px a sheet with snap points can rest at; empty without snap points. */
  snapSizes(): number[];
  /** Makes a snap point the active one and calls {@link SheetDrag.settle}. */
  commitSnap(index: number): void;
  /** Emits the cancelable close intent; resolves to whether the host actually closed. */
  requestDragClose(): Promise<boolean>;
};

type Sample = { y: number; t: number };

/**
 * Drag-to-dismiss for a bottom sheet, and resizing between snap points when it has them. Tracks the pointer 1:1 once it has moved past the
 * hysteresis, resists upward pulls (rubber band), and on release projects the momentum to decide
 * between dismissing and springing back from the live offset.
 *
 * The offset lives in the individual `translate` property, so it composes with the panel's
 * enter/exit `transform` animation: a dismiss hands off from the dragged position instead of jumping.
 */
export class SheetDrag {
  private _pointerId: number | null = null;
  private _startY = 0;
  private _active = false;
  private _offset = 0;
  private _samples: Sample[] = [];
  private _spring?: Animation;
  /** Snap heights and starting height of the current drag; empty without snap points. */
  private _sizes: number[] = [];
  private _startHeight = 0;
  /** Set by a drag until the click that ends it has passed. */
  private _suppressClick = false;

  constructor(private readonly _host: SheetDragHost) {}

  /** Clears any drag residue (call on open and after the close finishes). */
  reset(): void {
    this._spring?.cancel();
    this._spring = undefined;
    this._offset = 0;
    this._active = false;
    this._pointerId = null;
    this._samples = [];
    const panel = this._host.panelElement;
    if (panel) {
      panel.style.translate = "";
      panel.style.blockSize = "";
    }
  }

  /** Offset (px) below the resting place, for hosts that animate the exit themselves. */
  get offset(): number {
    return this._offset;
  }

  /** True once after a drag, for the click the browser sends when the pointer lifts. */
  consumeClick(): boolean {
    const dragged = this._suppressClick;
    this._suppressClick = false;
    return dragged;
  }

  readonly onPointerDown = (event: PointerEvent): void => {
    if (!this._host.enabled || event.button !== 0 || this._pointerId !== null) return;
    const path = event.composedPath();
    const zone = event.currentTarget as HTMLElement | null;
    for (const node of path) {
      if (node === zone) break;
      if (node instanceof HTMLElement && node.matches(INTERACTIVE)) return;
    }
    /* Before the cancel: a press on a moving sheet picks it up at the height it shows. */
    this._sizes = this._host.snapSizes();
    this._startHeight = this._sizes.length
      ? (this._host.panelElement?.getBoundingClientRect().height ?? 0)
      : 0;
    if (this._sizes.length && this._spring && this._host.panelElement) {
      this._host.panelElement.style.blockSize = `${this._startHeight}px`;
    }
    this._suppressClick = false;
    this._spring?.cancel();
    this._spring = undefined;
    this._pointerId = event.pointerId;
    this._startY = event.clientY - this._offset;
    this._active = false;
    this._samples = [{ y: event.clientY, t: event.timeStamp }];
    zone?.setPointerCapture?.(event.pointerId);
  };

  readonly onPointerMove = (event: PointerEvent): void => {
    if (event.pointerId !== this._pointerId) return;
    const panel = this._host.panelElement;
    if (!panel) return;
    const dy = event.clientY - this._startY;
    if (!this._active) {
      if (Math.abs(dy - this._offset) < SHEET_DRAG_HYSTERESIS) return;
      this._active = true;
      this._suppressClick = true;
    }
    if (this._sizes.length) {
      this._resize(panel, this._startHeight - dy);
    } else {
      const height = panel.getBoundingClientRect().height || 1;
      this._offset = dy >= 0 ? dy : -rubberband(-dy, height);
      panel.style.translate = `0 ${this._offset}px`;
    }
    this._samples.push({ y: event.clientY, t: event.timeStamp });
    const cutoff = event.timeStamp - VELOCITY_WINDOW_MS;
    while (this._samples.length > 2 && this._samples[0]!.t < cutoff) this._samples.shift();
  };

  readonly onPointerUp = (event: PointerEvent): void => {
    if (event.pointerId !== this._pointerId) return;
    const wasActive = this._active;
    this._pointerId = null;
    this._active = false;
    (event.currentTarget as HTMLElement | null)?.releasePointerCapture?.(event.pointerId);
    if (!wasActive || event.type === "pointercancel") {
      if (this._sizes.length) this.settle();
      else if (wasActive) this._springBack();
      return;
    }
    void this._release(this._velocity(event.timeStamp));
  };

  /**
   * Release velocity in px/s (positive = downward), from the samples in the last
   * {@link VELOCITY_WINDOW_MS} before the release. A pause before letting go therefore reads as 0
   * (the pointer was at rest), not as the speed of the earlier movement.
   */
  private _velocity(releasedAt: number): number {
    const recent = this._samples.filter((s) => s.t >= releasedAt - VELOCITY_WINDOW_MS);
    const first = recent[0];
    const last = recent[recent.length - 1];
    if (!first || !last || last.t <= first.t) return 0;
    return ((last.y - first.y) / (last.t - first.t)) * 1000;
  }

  private async _release(velocity: number): Promise<void> {
    const panel = this._host.panelElement;
    if (!panel) return;
    if (this._sizes.length) {
      await this._releaseToSnap(panel, velocity);
      return;
    }
    const height = panel.getBoundingClientRect().height;
    const dismiss = !this._host.persistent && shouldDismissSheet(this._offset, velocity, height);
    if (dismiss && (await this._host.requestDragClose())) return; // exit animation continues from here
    this._springBack();
  }

  /** Follows the pointer: the sheet resizes down to its lowest point, then moves out below it. */
  private _resize(panel: HTMLElement, height: number): void {
    const lowest = Math.min(...this._sizes);
    const highest = Math.max(...this._sizes);
    const over = height - highest;
    const size = over > 0 ? highest + rubberband(over, highest) : Math.max(height, lowest);
    this._offset = Math.max(0, lowest - height);
    panel.style.blockSize = `${size}px`;
    panel.style.translate = `0 ${this._offset}px`;
  }

  private async _releaseToSnap(panel: HTMLElement, velocity: number): Promise<void> {
    const lowest = Math.min(...this._sizes);
    let height = panel.getBoundingClientRect().height - this._offset;
    /* Only a sheet already below its lowest point is dismissed: a hard flick from the top stops there. */
    if (this._offset > 0) {
      const dismiss = !this._host.persistent && shouldDismissSheet(this._offset, velocity, lowest);
      if (dismiss && (await this._host.requestDragClose())) return;
      /* Refused, or not far enough: only an upward flick may still leave the lowest point. */
      if (velocity > 0) height = lowest;
    }
    this._host.commitSnap(nearestSnap(this._sizes, height - projectRelease(velocity)));
  }

  /** Runs the sheet from the height it shows to the resting height its styles give it. */
  settle(from = this._host.panelElement?.getBoundingClientRect().height ?? 0): void {
    const panel = this._host.panelElement;
    if (!panel) return;
    this._spring?.cancel();
    this._spring = undefined;
    const offset = this._offset;
    this._offset = 0;
    panel.style.translate = "";
    panel.style.blockSize = "";
    const to = panel.getBoundingClientRect().height;
    if ((from === to && offset === 0) || prefersReducedMotion()) return;
    /* A layout property on purpose: the footer and the end of the body stay in view all the way. */
    this._play(panel, [
      { blockSize: `${from}px`, translate: `0 ${offset}px` },
      { blockSize: `${to}px`, translate: "0 0px" },
    ]);
  }

  /** Returns to rest from the live offset on the spring curve (momentum interaction). */
  private _springBack(): void {
    const panel = this._host.panelElement;
    if (!panel) return;
    const from = this._offset;
    this._offset = 0;
    panel.style.translate = "";
    if (from === 0 || prefersReducedMotion()) return;
    this._play(panel, [{ translate: `0 ${from}px` }, { translate: "0 0px" }]);
  }

  private _play(panel: HTMLElement, keyframes: Keyframe[]): void {
    if (typeof panel.animate !== "function") return;
    const ease =
      getComputedStyle(panel).getPropertyValue("--vu-ease-spring").trim() ||
      "cubic-bezier(0.32, 0.72, 0, 1)";
    const spring = panel.animate(keyframes, {
      duration: motionDurationMs(readMotionDurationMs(panel, "slow")),
      easing: ease,
    });
    this._spring = spring;
    spring.onfinish = () => {
      if (this._spring === spring) this._spring = undefined;
    };
  }
}
