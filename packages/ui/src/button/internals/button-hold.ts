/** Progress of a hold-to-confirm button. */
export type ButtonHoldPhase = "idle" | "holding" | "armed";

/** A second assistive-technology click closer than this is a double activation, not a yes. */
export const HOLD_CONFIRM_MIN_GAP_MS = 400;
/** How long the "activate again" offer stays open. */
export const HOLD_CONFIRM_WINDOW_MS = 6000;

type ButtonHoldOptions = {
  /** Hold length in ms; read when the press starts. */
  duration: () => number;
  /** True while the button may not start a hold (disabled, loading). */
  inert: () => boolean;
  onPhase: (phase: ButtonHoldPhase) => void;
  /** The press lasted the full duration. */
  onDone: () => void;
};

/** Press-and-hold state for `<vu-button hold>`; owns its timers, so `cancel()` cleans everything. */
export class ButtonHold {
  private phase: ButtonHoldPhase = "idle";
  private timer: ReturnType<typeof setTimeout> | undefined;
  private armedAt = 0;
  private key = "";

  constructor(private readonly options: ButtonHoldOptions) {}

  cancel = (): void => {
    this.key = "";
    this.setPhase("idle");
  };

  /** A click without a pointer or key press: the first one arms, a later one confirms (`true`). */
  assistiveClick(): boolean {
    if (this.options.inert() || this.phase === "holding") return false;
    const now = Date.now();
    if (this.phase === "armed") {
      if (now - this.armedAt < HOLD_CONFIRM_MIN_GAP_MS) return false;
      this.cancel();
      return true;
    }
    this.armedAt = now;
    this.setPhase("armed");
    this.timer = setTimeout(this.cancel, HOLD_CONFIRM_WINDOW_MS);
    return false;
  }

  readonly onPointerDown = (event: PointerEvent): void => {
    if (event.button !== 0 || event.isPrimary === false) return;
    const target = event.currentTarget as HTMLElement;
    /* Touch captures the pointer implicitly, which would hide the finger leaving the button. */
    if (target.hasPointerCapture?.(event.pointerId)) target.releasePointerCapture(event.pointerId);
    this.start();
  };

  readonly onPointerEnd = (): void => {
    if (this.phase === "holding" && !this.key) this.cancel();
  };

  readonly onKeyDown = (event: KeyboardEvent): void => {
    if (event.key !== " " && event.key !== "Enter") {
      if (event.key === "Escape" && this.phase !== "idle") {
        /* Escape only drops the hold; an open dialog around the button stays open. */
        event.stopPropagation();
        this.cancel();
      }
      return;
    }
    /* The native click (Enter on keydown, Space on keyup) would skip the hold. */
    event.preventDefault();
    if (event.repeat || this.phase === "holding") return;
    this.start(event.key);
  };

  readonly onKeyUp = (event: KeyboardEvent): void => {
    if (event.key !== " " && event.key !== "Enter") return;
    event.preventDefault();
    if (this.key && event.key === this.key) this.cancel();
  };

  /** A long touch opens the browser's context menu, which would end the press. */
  readonly onContextMenu = (event: Event): void => {
    if (this.phase === "holding") event.preventDefault();
  };

  private start(key = ""): void {
    if (this.options.inert()) return;
    this.setPhase("holding");
    this.key = key;
    this.timer = setTimeout(this.finish, this.options.duration());
  }

  private readonly finish = (): void => {
    this.cancel();
    if (!this.options.inert()) this.options.onDone();
  };

  private setPhase(phase: ButtonHoldPhase): void {
    clearTimeout(this.timer);
    this.timer = undefined;
    if (phase === this.phase) return;
    this.phase = phase;
    this.options.onPhase(phase);
  }
}
