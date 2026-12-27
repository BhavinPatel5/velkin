import type { ReactiveController, ReactiveControllerHost } from "lit";
import { prefersReducedMotion, readMotionDurationMs, readMotionEasing } from "../utils/motion.js";

/** Triggers farther apart than this are not neighbours (px). */
const MAX_GAP_PX = 64;
/** A longer way than this is not slid: the surface just appears (px). */
const MAX_SLIDE_PX = 360;

export interface HoverHandoffOptions {
  getTrigger: () => Element | null | undefined;
  /** The positioned layer; `PopoverController` writes its side in `data-side`. */
  getSurface: () => HTMLElement | null | undefined;
  /** Closes the surface now. */
  close: () => void;
}

interface Place {
  trigger: DOMRect;
  surface: DOMRect;
  side: string | undefined;
}

/** Per kind of element, the surface that pointer and focus have just left. */
const justLeft = new Map<string, HoverHandoff>();

function gapBetween(a: DOMRect, b: DOMRect): number {
  return Math.hypot(
    Math.max(0, a.left - b.right, b.left - a.right),
    Math.max(0, a.top - b.bottom, b.top - a.bottom),
  );
}

/**
 * Lets hover surfaces of one kind take over from each other: when a neighbouring trigger is entered
 * while the last surface still waits to close, or a moment after it closed, the new one opens at
 * once and slides over from the old place, and the old one is gone. Give the popover the preset
 * `none` while `active`.
 */
export class HoverHandoff implements ReactiveController {
  /** This open or close belongs to a hand-off: it plays no motion of its own. */
  active = false;

  private _phase: "open" | "close" | null = null;
  /** Where the surface was when it closed. */
  private _closedAt: Place | null = null;
  private _from: Place | null = null;
  private _timer: ReturnType<typeof setTimeout> | undefined;
  private _slide: Animation | undefined;

  constructor(
    private readonly _host: ReactiveControllerHost & HTMLElement,
    private readonly _opts: HoverHandoffOptions,
  ) {
    _host.addController(this);
  }

  hostDisconnected(): void {
    this.stay();
    this._from = null;
  }

  /** Pointer and focus have left the open surface. */
  leave(): void {
    justLeft.get(this._host.localName)?.stay();
    justLeft.set(this._host.localName, this);
  }

  /** They came back, or the surface no longer counts. */
  stay(): void {
    clearTimeout(this._timer);
    this._closedAt = null;
    if (justLeft.get(this._host.localName) === this) justLeft.delete(this._host.localName);
  }

  /**
   * Call when the trigger is entered. True when a neighbour hands over: open now, without the delay.
   * `slide: false` (keyboard focus) shows it in place.
   */
  take(slide: boolean): boolean {
    const last = justLeft.get(this._host.localName);
    const place = last !== this && (last?._closedAt ?? last?._measure());
    const trigger = this._opts.getTrigger();
    if (!last || !place || !trigger) return false;
    if (gapBetween(place.trigger, trigger.getBoundingClientRect()) > MAX_GAP_PX) return false;
    last._release();
    this._setPhase("open");
    this._from = slide ? place : null;
    return true;
  }

  /** Call from the popover's `onOpenChange`. */
  sync(open: boolean): void {
    if (this._phase !== (open ? "open" : "close")) this._setPhase(null);
    this._slide?.cancel();
    if (open || this._phase === "close" || justLeft.get(this._host.localName) !== this) {
      this.stay();
      return;
    }
    this._closedAt = this._measure();
    this._timer = setTimeout(() => this.stay(), readMotionDurationMs(this._host, "slow"));
  }

  /** Call right after the popover opened, when the surface has its place. */
  play(): void {
    const from = this._from;
    this._from = null;
    const surface = this._opts.getSurface();
    const to = from && this._measure();
    if (!from || !to || !surface || from.side !== to.side) return;
    if (prefersReducedMotion() || typeof surface.animate !== "function") return;
    /* The edge at the trigger and the middle of the other axis meet, whatever the two sizes are. */
    const a = from.surface;
    const b = to.surface;
    const x =
      to.side === "left"
        ? a.right - b.right
        : to.side === "right"
          ? a.left - b.left
          : a.left + a.width / 2 - b.left - b.width / 2;
    const y =
      to.side === "top"
        ? a.bottom - b.bottom
        : to.side === "bottom"
          ? a.top - b.top
          : a.top + a.height / 2 - b.top - b.height / 2;
    const way = Math.hypot(x, y);
    if (way < 1 || way > MAX_SLIDE_PX) return;
    this._slide = surface.animate([{ translate: `${x}px ${y}px` }, { translate: "0px 0px" }], {
      duration: readMotionDurationMs(this._host, "normal"),
      easing: readMotionEasing(this._host, "interactive"),
    });
  }

  private _setPhase(phase: "open" | "close" | null): void {
    this._phase = phase;
    this.active = phase !== null;
  }

  private _measure(): Place | null {
    const trigger = this._opts.getTrigger();
    const surface = this._opts.getSurface();
    if (!trigger || !surface) return null;
    return {
      trigger: trigger.getBoundingClientRect(),
      surface: surface.getBoundingClientRect(),
      side: surface.dataset["side"],
    };
  }

  /** Another surface takes over: go without an exit, also when one already plays. */
  private _release(): void {
    const closed = this._closedAt !== null;
    this.stay();
    if (closed) {
      for (const exit of this._opts.getSurface()?.getAnimations?.() ?? []) exit.finish();
      return;
    }
    this._setPhase("close");
    this._opts.close();
  }
}
