import type { ReactiveControllerHost } from "lit";
import { ArriveOnce } from "../controllers/arrive-once.js";
import { isExpressiveMotion } from "../utils/motion.js";
import { staggerEnter } from "../utils/stagger.js";

/** How far (px) an option settles while it fades in. */
export function optionTravel(host: Element): number {
  return isExpressiveMotion(host) ? 8 : 4;
}

/**
 * Prompts and suggestions arrive in a short wave: when they are first seen, and when the app fills
 * an emptied row again. A set that is changed in place (a filter) shows at once.
 */
export class OptionWave {
  private _options: Element[] = [];
  private readonly _entrance: ArriveOnce;

  constructor(private readonly _host: ReactiveControllerHost & HTMLElement) {
    this._entrance = new ArriveOnce(_host, () => this._play());
  }

  /** Call when the slotted options changed. */
  changed(slot: HTMLSlotElement): void {
    const before = this._options.length;
    this._options = slot.assignedElements({ flatten: true });
    if (!this._options.length) return;
    if (!this._entrance.done) this._entrance.ready();
    else if (!before) this._play();
  }

  private _play(): void {
    /* The welcome screen brings its prompts in after its own texts. */
    if (this._host.closest("vu-chat-welcome")) return;
    staggerEnter(
      this._options.filter((el) => el.getClientRects().length),
      { scope: this._host, scale: 1, offset: { y: optionTravel(this._host) } },
    );
  }
}
