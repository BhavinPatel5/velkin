import type { ReactiveController, ReactiveControllerHost } from "lit";
import { collectFocusableIn } from "../utils/focus-trap.js";

/**
 * Tells a host when a scrolling region needs its own Tab stop: it overflows and holds no control
 * that would take the keyboard there. The browser adds such a stop by itself, but a focus trap
 * only knows the ones in the markup. The host renders `tabindex="0"` while `active` is true,
 * with `data-scroll-region`, which keeps the region from taking the initial focus of an overlay.
 */
export class ScrollFocusController implements ReactiveController {
  active = false;
  private _observer?: ResizeObserver;
  private readonly _observed = new Set<Element>();

  constructor(
    private readonly host: ReactiveControllerHost,
    private readonly getRegion: () => HTMLElement | null | undefined,
  ) {
    host.addController(this);
  }

  hostConnected(): void {
    /* The region outlives a DOM move, its observer does not. */
    this._follow();
  }

  hostUpdated(): void {
    if (this._observed.size === 0) this._follow();
  }

  hostDisconnected(): void {
    this._observer?.disconnect();
    this._observed.clear();
  }

  /** Call when a slot of the region changes. */
  refresh(): void {
    this._follow();
    this._measure();
  }

  /** Observes the region and its slotted content; the observer reports each new one once. */
  private _follow(): void {
    const region = this.getRegion();
    if (!region || typeof ResizeObserver === "undefined") return;
    this._observer ??= new ResizeObserver(() => this._measure());
    const slotted = [...region.querySelectorAll("slot")].flatMap((slot) =>
      slot.assignedElements({ flatten: true }),
    );
    const wanted = new Set<Element>([region, ...slotted]);
    for (const el of this._observed) {
      if (wanted.has(el)) continue;
      this._observer.unobserve(el);
      this._observed.delete(el);
    }
    for (const el of wanted) {
      if (this._observed.has(el)) continue;
      this._observer.observe(el);
      this._observed.add(el);
    }
  }

  private _measure(): void {
    const region = this.getRegion();
    if (!region) return;
    const active =
      region.scrollHeight > region.clientHeight + 1 && collectFocusableIn(region).length === 0;
    if (active === this.active) return;
    this.active = active;
    this.host.requestUpdate();
  }
}
