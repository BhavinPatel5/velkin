import type { ReactiveController, ReactiveControllerHost } from "lit";
import { isClient } from "../utils/env.js";
import { getNearestScrollParent } from "../utils/scroll-parent.js";

export type StickyEdge = "top" | "bottom";

export interface StickyControllerOptions {
  /** Gate. When it returns `false` the controller observes nothing and `stuck` is `false`. Default: always on. */
  enabled?: () => boolean;
  /** The `position: sticky` element. Default: the host. */
  target?: () => Element | null;
  /** Edge the target pins to. Default `"top"`. */
  edge?: () => StickyEdge;
  /**
   * Optional zero-size in-flow sentinel placed immediately before the target (`top`) or after it
   * (`bottom`) in the same scroll content. With a sentinel, detection is pure IntersectionObserver
   * (no scroll listener). Without one, the target itself is observed (see class docs).
   */
  sentinel?: () => Element | null;
  /** Host attribute mirrored while stuck (`:host([stuck])`). `false` disables. Default `"stuck"`. */
  attribute?: string | false;
  /** Called after `stuck` changes. */
  onChange?: (stuck: boolean) => void;
}

/** Edge tolerance in CSS px (sub-pixel layout, zoom rounding). */
const EPSILON = 1;

/**
 * Stuck detection for sticky chrome (navbar, menubar, appbar, data-table headers).
 *
 * "Stuck" = pinned at its sticky inset **and** displaced from its natural position. A bar that
 * simply starts at the top of its scroller (scroll 0) sits at the edge but is not stuck.
 *
 * - **Sentinel mode** (`sentinel` given): an IntersectionObserver on the sentinel. Stuck when the
 *   sentinel has left the root past the pinned edge. No listeners, no layout reads.
 * - **Target mode** (default): an IntersectionObserver on the target, its root margin shrunk by
 *   the sticky inset + 1px, reports when the target reaches the edge (entry rects, no forced
 *   layout). While it sits at the edge, a passive scroll listener on the scroll root re-checks
 *   the edge + scroll offset synchronously (the test appbar uses).
 *
 * No timers or rAF. Everything is rebuilt when `enabled` / `edge` / `target` / `sentinel` change
 * (checked in `hostUpdate`) and torn down on disconnect.
 *
 * Do not declare `stuck` as a reactive `@property` on the host; read `controller.stuck` in
 * `render()` and style `:host([stuck])`.
 */
export class StickyController implements ReactiveController {
  private readonly _host: ReactiveControllerHost & Element;
  private readonly _opts: StickyControllerOptions;
  private _stuck = false;
  private _atEdge = false;
  private _observer: IntersectionObserver | null = null;
  private _scrollRoot: HTMLElement | null = null;
  private _scrollTarget: EventTarget | null = null;
  private _key: readonly unknown[] | null = null;
  private _connected = false;

  constructor(host: ReactiveControllerHost & Element, options: StickyControllerOptions = {}) {
    this._host = host;
    this._opts = options;
    host.addController(this);
  }

  /** Whether the target is currently stuck. */
  get stuck(): boolean {
    return this._stuck;
  }

  hostConnected(): void {
    this._connected = true;
    this._key = null;
  }

  /** Before render: reconcile the gate (state set here joins the current update). */
  hostUpdate(): void {
    if (!this._connected) return;
    if (!this._enabled()) {
      if (this._key !== null) this._teardown();
      this._key = null;
      this._setStuck(false, false);
    }
  }

  /** After render: (re)build observers once the target / sentinel exist in the DOM. */
  hostUpdated(): void {
    if (!this._connected || !isClient() || !this._enabled()) return;
    const key = [this._edge(), this._target(), this._sentinel()] as const;
    if (this._key && key.every((v, i) => v === this._key![i])) return;
    this._teardown();
    this._key = key;
    this._setup();
  }

  hostDisconnected(): void {
    this._connected = false;
    this._teardown();
    this._key = null;
    this._setStuck(false, false);
  }

  private _enabled(): boolean {
    return this._opts.enabled ? this._opts.enabled() : true;
  }

  private _edge(): StickyEdge {
    return this._opts.edge?.() ?? "top";
  }

  private _target(): Element | null {
    return this._opts.target ? this._opts.target() : this._host;
  }

  private _sentinel(): Element | null {
    return this._opts.sentinel?.() ?? null;
  }

  private _setup(): void {
    const target = this._target();
    if (!target || typeof IntersectionObserver === "undefined") return;
    const edge = this._edge();
    const sentinel = this._sentinel();
    this._scrollRoot = getNearestScrollParent(sentinel ?? target);
    const inset = this._readInset(target, edge);

    if (sentinel) {
      const margin = edge === "top" ? `${-inset}px 0px 0px 0px` : `0px 0px ${-inset}px 0px`;
      this._observer = new IntersectionObserver((entries) => this._onSentinel(entries), {
        root: this._scrollRoot,
        rootMargin: margin,
        threshold: [0],
      });
      this._observer.observe(sentinel);
      return;
    }

    const shrink = inset + EPSILON;
    const margin = edge === "top" ? `${-shrink}px 0px 0px 0px` : `0px 0px ${-shrink}px 0px`;
    this._observer = new IntersectionObserver((entries) => this._onTarget(entries), {
      root: this._scrollRoot,
      rootMargin: margin,
      threshold: [0, 1],
    });
    this._observer.observe(target);
  }

  private _teardown(): void {
    this._observer?.disconnect();
    this._observer = null;
    this._unbindScroll();
    this._scrollRoot = null;
    this._atEdge = false;
  }

  private _readInset(target: Element, edge: StickyEdge): number {
    const style = getComputedStyle(target);
    const value = parseFloat(edge === "top" ? style.top : style.bottom);
    return Number.isFinite(value) ? value : 0;
  }

  private _onSentinel(entries: IntersectionObserverEntry[]): void {
    const entry = entries[entries.length - 1];
    if (!entry) return;
    const root = entry.rootBounds ?? this._rootRect();
    const rect = entry.boundingClientRect;
    const edge = this._edge();
    const passed =
      !entry.isIntersecting &&
      (edge === "top" ? rect.bottom <= root.top + EPSILON : rect.top >= root.bottom - EPSILON);
    this._setStuck(passed, true);
  }

  private _onTarget(entries: IntersectionObserverEntry[]): void {
    const entry = entries[entries.length - 1];
    if (!entry) return;
    /* Clipped by the 1px-shrunk root → the target touches (or is past) its pinned edge. */
    this._atEdge = entry.intersectionRatio < 1;
    if (this._atEdge) {
      this._bindScroll();
      this._evaluateTarget();
    } else {
      this._unbindScroll();
      this._setStuck(false, true);
    }
  }

  /** Synchronous check: pinned at the inset AND scrolled away from the natural position. */
  private _evaluateTarget(): void {
    const target = this._target();
    if (!target) return;
    const edge = this._edge();
    const inset = this._readInset(target, edge);
    const rect = target.getBoundingClientRect();
    const root = this._rootRect();
    const offset = this._scrollOffset();
    let stuck: boolean;
    if (edge === "bottom") {
      const max = this._maxScroll();
      stuck = Math.abs(root.bottom - rect.bottom - inset) <= EPSILON && offset < max - EPSILON;
    } else {
      stuck = Math.abs(rect.top - root.top - inset) <= EPSILON && offset > 0;
    }
    this._setStuck(stuck, true);
  }

  private _rootRect(): { top: number; bottom: number } {
    const root = this._scrollRoot;
    if (root) {
      const r = root.getBoundingClientRect();
      const top = r.top + root.clientTop;
      return { top, bottom: top + root.clientHeight };
    }
    return { top: 0, bottom: window.innerHeight };
  }

  private _scrollOffset(): number {
    return this._scrollRoot ? this._scrollRoot.scrollTop : window.scrollY;
  }

  private _maxScroll(): number {
    const root = this._scrollRoot;
    if (root) return root.scrollHeight - root.clientHeight;
    return document.documentElement.scrollHeight - window.innerHeight;
  }

  private _bindScroll(): void {
    if (this._scrollTarget) return;
    this._scrollTarget = this._scrollRoot ?? window;
    this._scrollTarget.addEventListener("scroll", this._onScroll, { passive: true });
  }

  private _unbindScroll(): void {
    this._scrollTarget?.removeEventListener("scroll", this._onScroll);
    this._scrollTarget = null;
  }

  private readonly _onScroll = (): void => {
    if (this._atEdge) this._evaluateTarget();
  };

  private _setStuck(stuck: boolean, notify: boolean): void {
    if (stuck === this._stuck) return;
    this._stuck = stuck;
    const attr = this._opts.attribute ?? "stuck";
    if (attr) this._host.toggleAttribute(attr, stuck);
    if (notify) this._host.requestUpdate();
    this._opts.onChange?.(stuck);
  }
}
