import type { ReactiveController, ReactiveControllerHost } from "lit";
import { flipChildren } from "../utils/flip-layout.js";

/** After this long (ms) the page may have scrolled or changed, so the measured places are old. */
const STALE_AFTER_MS = 1000;

/**
 * For a part that asks to be removed but leaves the removing to the app. Call `expect()` just
 * before the event: when the host then leaves the page, its neighbours glide into the gap.
 */
export class RemovalGap implements ReactiveController {
  private _left: (() => void) | undefined;
  private _until = 0;

  constructor(private readonly host: ReactiveControllerHost & HTMLElement) {
    host.addController(this);
  }

  expect(): void {
    const { host } = this;
    const parent = host.parentElement;
    /* A list item around only this part goes with it. */
    const item = parent?.localName === "li" && parent.childElementCount === 1 ? parent : host;
    const siblings = [...(item.parentNode?.children ?? [])].filter(
      (el) => el !== item && el.slot === item.slot,
    );
    this._until = performance.now() + STALE_AFTER_MS;
    const left = new Promise<void>((resolve) => (this._left = resolve));
    void flipChildren(
      () => siblings,
      () => left,
      { scope: host, easing: "interactive" },
    );
  }

  hostDisconnected(): void {
    if (performance.now() <= this._until) this._left?.();
    this._left = undefined;
  }
}
