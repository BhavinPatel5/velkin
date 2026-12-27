/** A release after the pointer stood still this long (ms) has no speed left. */
const HOLD_MS = 80;
/** Above this start, relative to an even pace, the settle gets shorter instead of steeper. */
const MAX_START = 4;

/** Speed of a pointer along one axis, px/ms, from its latest moves. */
export class SwipeSpeed {
  private _at = 0;
  private _time = 0;
  private _speed = 0;

  start(at: number, time: number): void {
    this._at = at;
    this._time = time;
    this._speed = 0;
  }

  move(at: number, time: number): void {
    const passed = time - this._time;
    if (passed <= 0) return;
    /* Half the newest step: a single uneven event does not decide the speed. */
    this._speed = (this._speed + (at - this._at) / passed) / 2;
    this._at = at;
    this._time = time;
  }

  release(time: number): number {
    return time - this._time > HOLD_MS ? 0 : this._speed;
  }
}

export interface CarouselSettle {
  durationMs: number;
  easing: string;
}

/**
 * How the slides go on after a swipe: they leave at the speed of the pointer. `distance` (px) is
 * what is left to travel, with the sign of `speed` (px/ms). Null when the theme's own curve suits,
 * because the swipe was slow or the slides return against it.
 */
export function carouselSettle(
  speed: number,
  distance: number,
  durationMs: number,
): CarouselSettle | null {
  const start = distance ? (speed * durationMs) / distance : 0;
  if (!(start > 1)) return null;
  const shorter = Math.max(0.5, Math.min(1, MAX_START / start));
  const slope = start * shorter;
  const x = Math.min(0.3, 1 / slope);
  return {
    durationMs: Math.round(durationMs * shorter),
    easing: `cubic-bezier(${x.toFixed(3)}, ${Math.min(1, x * slope).toFixed(3)}, 0.35, 1)`,
  };
}
