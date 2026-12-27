import type { ReactiveController, ReactiveControllerHost } from "lit";
import { glideMark } from "./mark-glide.js";

/** On the track while the copy is on its way: its members hide their own mark. */
const ATTR = "data-gliding";

export interface MovingMarkSelectors {
  /** Positioned element around all members. */
  track: string;
  /** The member that has the mark now. */
  marked: string;
  /** Class that styles the travelling copy. */
  className: string;
}

/**
 * The mark of a list where each member paints its own. Call `capture()` just before a change that
 * should glide, and `settle()` after each render that can move the mark. A change without a
 * capture (keyboard, a value from the app) shows at once and ends a glide that is still running.
 */
export class MovingMark implements ReactiveController {
  private _from: DOMRect | undefined;

  constructor(
    private readonly _host: ReactiveControllerHost & { readonly renderRoot: ParentNode },
    private readonly _selectors: MovingMarkSelectors,
  ) {
    _host.addController(this);
  }

  hostDisconnected(): void {
    this._from = undefined;
    this._stop(this._track());
  }

  /** Pass the click when there is one: a click made with the keyboard does not glide. */
  capture(click?: MouseEvent): void {
    this._from = click && !click.detail ? undefined : this._box(this._track());
  }

  settle(): void {
    const from = this._from;
    this._from = undefined;
    const track = this._track();
    const to = from && this._box(track);
    const moves = !!to && Math.hypot(to.x - from.x, to.y - from.y) >= 1;
    const land = () => track?.removeAttribute(ATTR);
    if (track && moves && glideMark(track, this._selectors.className, from, to, land)) {
      track.setAttribute(ATTR, "");
    } else this._stop(track);
  }

  private _track(): HTMLElement | null {
    /* No render root yet on a host that was never connected. */
    return this._host.renderRoot?.querySelector<HTMLElement>(this._selectors.track) ?? null;
  }

  private _box(track: HTMLElement | null): DOMRect | undefined {
    const box = track?.querySelector(this._selectors.marked)?.getBoundingClientRect();
    return box?.width ? box : undefined;
  }

  private _stop(track: HTMLElement | null): void {
    if (!track?.hasAttribute(ATTR)) return;
    track.querySelector(":scope > [data-mark-glide]")?.remove();
    track.removeAttribute(ATTR);
  }
}
