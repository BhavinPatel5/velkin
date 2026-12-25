import type { ReactiveController, ReactiveControllerHost } from "lit";

/**
 * Keeps the tooltip of a tapped mark open. A tap sends `pointerleave` as soon as the finger lifts,
 * before `click`, so on touch the next press outside the plot dismisses instead.
 */
export class TouchTooltipController implements ReactiveController {
  private _plot: EventTarget | null = null;

  constructor(
    host: ReactiveControllerHost,
    private readonly dismiss: () => void,
  ) {
    host.addController(this);
  }

  /** `pointerleave` handler for the plot. */
  readonly onLeave = (e: PointerEvent): void => {
    if (e.pointerType !== "touch") {
      this.dismiss();
      return;
    }
    this._plot = e.currentTarget;
    document.addEventListener("pointerdown", this._onOutsidePress, true);
  };

  /** `pointercancel` handler for the plot: the touch became a page scroll, not a tap. */
  readonly onCancel = (e: PointerEvent): void => {
    if (e.pointerType === "touch") this.dismiss();
  };

  private readonly _onOutsidePress = (e: Event): void => {
    if (this._plot && e.composedPath().includes(this._plot)) return;
    this.hostDisconnected();
    this.dismiss();
  };

  hostDisconnected(): void {
    this._plot = null;
    if (typeof document !== "undefined") {
      document.removeEventListener("pointerdown", this._onOutsidePress, true);
    }
  }
}
