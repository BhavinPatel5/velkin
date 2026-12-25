import { html, LitElement, type PropertyValues } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import { classMap } from "lit/directives/class-map.js";
import { isClient, isServer, canUseRaf } from "../internals/utils/env.js";
import { getNearestScrollParent } from "../internals/utils/scroll-parent.js";
import { StickyController } from "../internals/controllers/sticky-controller.js";
import { getDeepActiveElement, isComposedWithin } from "../internals/utils/focus.js";
import { appbarStyles } from "./appbar.style.js";
import type { VuAppbarPlacement, VuAppbarSize } from "./appbar.types.js";
import { withComponentPresets } from "../internals/controllers/preset-controller.js";
import { SlotPresenceController } from "../internals/controllers/slot-presence.js";

export type { VuAppbarPlacement, VuAppbarSize } from "./appbar.types.js";

/** Min scroll-delta (px) to react to — filters out trackpad jitter. */
const SCROLL_DELTA_THRESHOLD = 8;

/** Don't auto-hide until the user has scrolled at least this far from the top. */
const SCROLL_HIDE_FLOOR = 80;

/**
 * @element vu-appbar
 *
 * @summary An application bar component with start, center, and end slots.
 *
 * @status stable
 * @since 0.1.0
 *
 * @documentation https://velkinui.com/docs/components/appbar
 *
 * @slot start - Leading content; hidden when empty.
 * @slot - Center content; hidden when empty.
 * @slot end - Trailing content; hidden when empty.
 *
 * @property {VuAppbarSize} size - Padding, gap, and bar height. Default: `"md"`.
 * @property {VuAppbarPlacement} placement - Pin to top or bottom when `sticky`. Default: `"top"`.
 * @property {boolean} sticky - Pins via `position: sticky`. Default: `false`.
 * @property {boolean} condense - When `sticky` and scrolled, shortens the bar one chrome step and adds the sticky shadow (same as vu-navbar / vu-menubar). Default: `false`.
 * @property {boolean} autohide - Hides on scroll-down, reveals on scroll-up (nearest scrollport or window). Never hides while focus is inside, and reveals on `focusin`. Default: `false`.
 *
 * @csspart bar - Outer paint surface.
 * @csspart container - Inner layout row.
 * @csspart start - Leading slot wrapper.
 * @csspart body - Center slot wrapper.
 * @csspart end - Trailing slot wrapper.
 *
 * @cssproperty --appbar-bg - Surface background.
 * @cssproperty --appbar-fg - Surface text color.
 * @cssproperty --appbar-py - Block padding.
 * @cssproperty --appbar-px - Inline padding.
 * @cssproperty --appbar-gap - Gap between and within zones.
 * @cssproperty --appbar-border - Border shorthand.
 * @cssproperty --appbar-shadow - Surface shadow.
 * @cssproperty --appbar-min-block-size - Minimum bar height.
 * @cssproperty --appbar-control-size - Recommended slotted icon-action hit target.
 * @cssproperty --appbar-control-icon-size - Recommended slotted icon glyph size.
 * @cssproperty --appbar-content-max-inline-size - Max width for centered content.
 * @cssproperty --appbar-offset-top - Sticky top inset.
 * @cssproperty --appbar-offset-bottom - Sticky bottom inset.
 */
@customElement("vu-appbar")
@withComponentPresets
export class VuAppbar extends LitElement {
  /* Marks filled slots on the host so empty regions hide in every engine. */
  private readonly slotPresence = new SlotPresenceController(this);
  static override styles = appbarStyles;

  /** Padding, gap, and bar height. */
  @property({ type: String, reflect: true })
  size: VuAppbarSize = "md";

  /** Pin to top or bottom when `sticky`. */
  @property({ type: String, reflect: true })
  placement: VuAppbarPlacement = "top";

  /** Pins via `position: sticky`. */
  @property({ type: Boolean, reflect: true })
  sticky = false;

  /** When `sticky` and scrolled, shortens the bar one chrome step and adds the sticky shadow. */
  @property({ type: Boolean, reflect: true })
  condense = false;

  /** Hides on scroll-down, reveals on scroll-up (nearest scrollport or window). */
  @property({ type: Boolean, reflect: true })
  autohide = false;

  /** Stuck detection for `sticky condense` (pinned edge follows `placement`); mirrors host `[stuck]`. */
  private readonly _sticky = new StickyController(this, {
    enabled: () => this.sticky && this.condense,
    edge: () => (this.placement === "bottom" ? "bottom" : "top"),
  });

  /** True while autohide has slid the surface out of view; reset on scroll-up. */
  @state()
  private _isHidden = false;

  /** Nearest overflow scrollport, or null when the viewport / window is the scroll root. */
  private _scrollRoot: HTMLElement | null = null;

  /** EventTarget currently holding the scroll listener (element or window). */
  private _scrollTarget: EventTarget | null = null;

  /** Last observed scroll offset — used to compute scroll direction for autohide. */
  private _lastScrollY = 0;

  /** Throttle flag for the rAF-batched scroll handler. */
  private _scrollFrame: number | null = null;

  override connectedCallback(): void {
    super.connectedCallback();
    this.addEventListener("focusin", this._onFocusIn);
    if (isServer) return;
    this._bindScrollListener();
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.removeEventListener("focusin", this._onFocusIn);
    if (isServer) return;
    this._unbindScrollListener();
    if (this._scrollFrame !== null) cancelAnimationFrame(this._scrollFrame);
    this._scrollFrame = null;
  }

  override willUpdate(changed: PropertyValues<this>): void {
    if (changed.has("autohide") && !this.autohide) {
      this._isHidden = false;
    }
  }

  override updated(changed: PropertyValues<this>): void {
    if (changed.has("autohide") && isClient()) {
      this._bindScrollListener();
    }
  }

  /** Visibility intent — autohide must be on for the scroll-tracked '_isHidden' state to actually hide the bar. */
  private get _effectivelyHidden(): boolean {
    return this.autohide && this._isHidden;
  }

  private _readScrollY(): number {
    return this._scrollRoot ? this._scrollRoot.scrollTop : window.scrollY;
  }

  private _bindScrollListener(): void {
    this._unbindScrollListener();
    if (!isClient()) return;
    this._scrollRoot = getNearestScrollParent(this);
    this._scrollTarget = this._scrollRoot ?? window;
    this._lastScrollY = this._readScrollY();
    this._scrollTarget.addEventListener("scroll", this._onScroll, { passive: true });
  }

  private _unbindScrollListener(): void {
    this._scrollTarget?.removeEventListener("scroll", this._onScroll);
    this._scrollTarget = null;
  }

  private _onScroll = (): void => {
    if (!this.autohide) return;
    this._scheduleScrollFrame();
  };

  /** rAF-batched scroll work: autohide direction tracking. */
  private _scheduleScrollFrame(): void {
    if (!canUseRaf() || this._scrollFrame !== null) return;
    this._scrollFrame = requestAnimationFrame(() => {
      this._scrollFrame = null;
      if (this.autohide) this._evaluateAutohide();
    });
  }

  /** WCAG 2.4.11: focus moving into a slid-out bar reveals it. */
  private _onFocusIn = (): void => {
    if (this._isHidden) this._isHidden = false;
  };

  private _hasFocusWithin(): boolean {
    return isComposedWithin(this, getDeepActiveElement(document));
  }

  /** Direction-tracked autohide; ignores small jitter and floors at SCROLL_HIDE_FLOOR. */
  private _evaluateAutohide(): void {
    const y = this._readScrollY();
    const dy = y - this._lastScrollY;
    if (Math.abs(dy) < SCROLL_DELTA_THRESHOLD) return;
    if (dy > 0 && y > SCROLL_HIDE_FLOOR) {
      /* Never slide away a bar that holds focus. */
      if (!this._hasFocusWithin()) this._isHidden = true;
    } else if (dy < 0) {
      this._isHidden = false;
    }
    this._lastScrollY = y;
  }

  override render() {
    const barClasses = classMap({
      "is-stuck": this._sticky.stuck,
      "is-hidden": this._effectivelyHidden,
    });
    return html`
      <div part="bar" class=${barClasses}>
        <div part="container">
          <div part="start">
            <slot name="start"></slot>
          </div>
          <div part="body">
            <slot></slot>
          </div>
          <div part="end">
            <slot name="end"></slot>
          </div>
        </div>
      </div>
    `;
  }
}
declare global {
  interface HTMLElementTagNameMap {
    "vu-appbar": VuAppbar;
  }
}
