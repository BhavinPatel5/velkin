import type { ReactiveController, ReactiveControllerHost } from "lit";
import { isComposedWithin } from "../utils/focus.js";

export type HoverIntentOptions = {
  isOpen: () => boolean;
  open: () => void;
  close: () => void;
  /** Dwell before opening, in ms. */
  openDelay: () => number;
  /** Grace after pointer and focus have left, in ms. */
  closeDelay: () => number;
  /** The panel, so focus inside it keeps it open however the focus got there. */
  getSurface: () => HTMLElement | null;
  enabled?: () => boolean;
};

/** True when the browser would show a focus ring, i.e. the focus came from the keyboard. */
function isKeyboardFocus(target: EventTarget | undefined): boolean {
  try {
    return target instanceof Element && target.matches(":focus-visible");
  } catch {
    return true;
  }
}

/**
 * Opens a panel on mouse / pen hover and on keyboard focus, and closes it once both have left.
 * Bind the handlers to one element that contains the trigger and the panel. Touch is ignored: a tap
 * belongs to the trigger, and hosts that want tap-to-open handle `click`.
 */
export class HoverIntentController implements ReactiveController {
  private _timer: ReturnType<typeof setTimeout> | null = null;
  private _hovered = false;
  private _focused = false;
  private _muted = false;

  constructor(
    host: ReactiveControllerHost,
    private readonly _opts: HoverIntentOptions,
  ) {
    host.addController(this);
  }

  /** Whether a mouse or pen is over the trigger or the panel. */
  get hovered(): boolean {
    return this._hovered;
  }

  hostDisconnected(): void {
    this._hovered = false;
    this._focused = false;
    this.cancel();
  }

  /** Drops a pending open or close. */
  cancel(): void {
    if (this._timer !== null) clearTimeout(this._timer);
    this._timer = null;
  }

  /** Focuses `target` without treating that as a request to open. */
  focusQuietly(target: HTMLElement | null | undefined): void {
    this._muted = true;
    target?.focus();
    this._muted = false;
    this._focused = false;
  }

  readonly onPointerEnter = (event: PointerEvent): void => {
    if (event.pointerType === "touch") return;
    this._hovered = true;
    this._schedule(true);
  };

  readonly onPointerLeave = (event: PointerEvent): void => {
    if (event.pointerType === "touch") return;
    this._hovered = false;
    this._settle();
  };

  /** A press acts on the trigger, so it drops an open that is still waiting. */
  readonly onPointerDown = (): void => {
    if (!this._opts.isOpen()) this.cancel();
  };

  readonly onFocusIn = (event: FocusEvent): void => {
    if (this._muted) return;
    const target = event.composedPath()[0];
    const surface = this._opts.getSurface();
    const inside = !!surface && target instanceof Node && isComposedWithin(surface, target);
    if (!inside && !isKeyboardFocus(target)) return;
    this._focused = true;
    this._schedule(true);
  };

  readonly onFocusOut = (event: FocusEvent): void => {
    const base = event.currentTarget;
    const next = event.relatedTarget;
    if (base instanceof Node && next instanceof Node && isComposedWithin(base, next)) return;
    this._focused = false;
    this._settle();
  };

  private _settle(): void {
    if (!this._hovered && !this._focused) this._schedule(false);
  }

  private _schedule(open: boolean): void {
    this.cancel();
    if (open === this._opts.isOpen()) return;
    if (open && this._opts.enabled && !this._opts.enabled()) return;
    const run = open ? this._opts.open : this._opts.close;
    const ms = open ? this._opts.openDelay() : this._opts.closeDelay();
    if (!(ms > 0)) {
      run();
      return;
    }
    this._timer = setTimeout(() => {
      this._timer = null;
      run();
    }, ms);
  }
}
