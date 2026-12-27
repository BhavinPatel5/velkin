import { localized } from "@lit/localize";
import { html, LitElement, nothing, type PropertyValues } from "lit";
import { customElement, property, query, state } from "lit/decorators.js";
import { msg, str } from "../internals/utils/localize.js";
import { devWarnOnceForHost } from "../internals/utils/dev-warn.js";
import { VuCarouselItem } from "../carousel-item/carousel-item.js";
import { VuIcon } from "../icon/icon.js";
import { carouselStyles } from "./carousel.style.js";
import {
  connectCarouselAutoplay,
  createCarouselAutoplayState,
  disconnectCarouselAutoplay,
  onCarouselFocusIn,
  onCarouselFocusOut,
  onCarouselMouseEnter,
  onCarouselMouseLeave,
  reconcileCarouselAutoplay,
  type CarouselAutoplayHost,
} from "./internals/carousel-autoplay.js";
import {
  renderCarouselArrows,
  renderCarouselDots,
  renderCarouselLive,
  type CarouselControlsRenderContext,
} from "./internals/carousel-controls.render.js";
import { CarouselDotsMotion } from "./internals/carousel-dots-motion.js";
import {
  clearCarouselSettle,
  onCarouselClickCapture,
  onCarouselPointerCancel,
  onCarouselPointerDown,
  onCarouselPointerMove,
  onCarouselPointerUp,
  syncCarouselDragTransform,
  type CarouselDragHost,
} from "./internals/carousel-drag.js";
import { SwipeSpeed } from "./internals/carousel-settle.js";
import {
  getCarouselItems,
  isCarouselDragControlTarget,
  syncCarouselItems,
} from "./internals/carousel-slides.js";
import type {
  VuCarouselChangeDetail,
  VuCarouselControls,
  VuCarouselGap,
  VuCarouselOrientation,
} from "./carousel.types.js";
import { defaultTruePresenceConverter } from "../internals/utils/boolean-attribute.js";
import { withComponentPresets } from "../internals/controllers/preset-controller.js";
import { ICONS } from "../internals/icon.js";
import { resolveIsRtl } from "../internals/utils/dir.js";

/** Roles whose arrow / Home / End keys belong to the control, not to slide navigation. */
const ARROW_KEY_ROLES = new Set([
  "textbox",
  "searchbox",
  "combobox",
  "listbox",
  "option",
  "slider",
  "spinbutton",
  "tab",
  "radio",
  "menu",
  "menubar",
  "menuitem",
  "menuitemcheckbox",
  "menuitemradio",
  "treeitem",
  "gridcell",
]);

export type {
  VuCarouselChangeDetail,
  VuCarouselControls,
  VuCarouselGap,
  VuCarouselOrientation,
} from "./carousel.types.js";

/**
 * @element vu-carousel
 *
 * @summary A slide carousel component with navigation, drag, and autoplay.
 *
 * @status stable
 * @since 0.1.0
 *
 * @documentation https://velkinui.com/docs/components/carousel
 * @dependency vu-icon
 * @dependency vu-carousel-item
 *
 * @slot - Default slot for `<vu-carousel-item>` slides. The parent relays slide ARIA (`role="group"`, roledescription, "N of M" / item `label`, `inert` / `aria-hidden` when offscreen).
 * @slot prev-icon - Optional override for the previous-arrow icon. Defaults to a chevron.
 * @slot next-icon - Optional override for the next-arrow icon. Defaults to a chevron.
 *
 * @csspart base - Outer wrapper containing viewport and controls.
 * @csspart viewport - The clipping container; slides translate within this.
 * @csspart track - The flex container that translates by `--carousel-index`.
 * @csspart prev - The previous-slide button.
 * @csspart next - The next-slide button.
 * @csspart rotation - The pause/play rotation control rendered first while `autoplay` is on (WCAG 2.2.2).
 * @csspart dots - The labelled `role="group"` container for the dot slide pickers (APG basic carousel; no tab roles).
 * @csspart dot - Each dot slide picker (a real `<button>`; the active one carries `aria-current="true"`). With `slidesToScroll` > 1 the last dot targets the final position.
 * @csspart dot-active - Added to the active dot (for `::part(dot-active)` styling).
 * @csspart live - The visually-hidden live region announcing the current slide.
 * @csspart loading - The loading overlay shown when `loading` is true.
 * @csspart spinner - The spinner inside the loading overlay.
 *
 * @cssproperty --carousel-gap - Resolved gap between slides. Override per-host to bypass the `gap` preset.
 * @cssproperty --carousel-duration - Slide-transition duration (default `--vu-duration-slow`).
 * @cssproperty --carousel-easing - Slide-transition easing (default `--vu-ease-out-fluid`).
 *
 * @fires {CustomEvent<VuCarouselChangeDetail>} vu-change - Active slide index changed (API, click, drag, keyboard, or autoplay).
 *
 * Composition: slot `<vu-carousel-item>` children as slides. The component handles layout (flex track + per-slide flex-basis), translation (CSS `transform` driven by `--carousel-index`), drag (pointer events with capture, snaps on threshold), autoplay (auto-pauses on hover, focus-within, when offscreen, when reduced-motion is set), and ARIA (region/slide labels, live region, dot slide-picker buttons with `aria-current` (APG basic pattern)).
 *
 * Layout: `slidesPerView` and `gap` together determine each slide's flex-basis: `(100% - (slidesPerView - 1) * gap) / slidesPerView`. The track translates by `index * (basis + gap)` — one transform handles every (slides, gap, direction) combination. Vertical orientation flips the axis; consumers must give the host a `block-size` so there's a viewport to clip against. `<vu-carousel-item>` fills each vertical slice automatically.
 *
 * Accessibility (per WAI-ARIA APG carousel pattern): host carries `role="region"` and `aria-roledescription="carousel"`; pass `label` to set the accessible name (e.g., "Featured products"). Each `<vu-carousel-item>` gets `role="group"`, `aria-roledescription="slide"`, `aria-label` from item `label` or "N of M", and `inert` + `aria-hidden` when offscreen. Dots are real `<button>` elements with `aria-current="true"` on the active one. A visually-hidden live region (`aria-live="polite"`) announces the current slide on change. Keyboard: ArrowLeft / ArrowRight (or ArrowUp / ArrowDown for vertical) move; Home / End jump to first / last. Autoplay pauses on hover, focus-within, when the carousel scrolls offscreen, and when `prefers-reduced-motion: reduce` is set.
 */
@customElement("vu-carousel")
@localized()
@withComponentPresets
export class VuCarousel extends LitElement implements CarouselAutoplayHost, CarouselDragHost {
  static override styles = carouselStyles;

  static dependencies: Record<string, CustomElementConstructor> = {
    "vu-icon": VuIcon,
    "vu-carousel-item": VuCarouselItem,
  };

  /** Active slide index (zero-based). Reflected so consumers can drive it from outside via `index` attribute. */
  @property({ type: Number, reflect: true })
  index = 0;

  /** How many slides are visible at once. */
  @property({ type: Number })
  slidesPerView = 1;

  /** How many slides advance per `next()` / `prev()` / dot click. */
  @property({ type: Number })
  slidesToScroll = 1;

  /** Wraps around at the end / start instead of stopping. When `false` (default), navigation stops at the edges and arrow buttons get `disabled`. */
  @property({ type: Boolean, reflect: true })
  loop = false;

  /** Auto-rotates through slides. Off by default — auto-rotation is hostile UX without an explicit ask. Respects `prefers-reduced-motion: reduce` (treated as off). */
  @property({ type: Boolean, reflect: true })
  autoplay = false;

  /** Milliseconds between autoplay advances. */
  @property({ type: Number })
  interval = 5000;

  /** Pause autoplay while the pointer is over the carousel. Focus-within always pauses regardless of this flag (a11y requirement). */
  @property({ type: Boolean, converter: defaultTruePresenceConverter })
  pauseOnHover = true;

  /** Which navigation affordances render. */
  @property({ type: String, reflect: true })
  controls: VuCarouselControls = "dots";

  /** Gap between slides. */
  @property({ type: String, reflect: true })
  gap: VuCarouselGap = "none";

  /** Layout axis. `vertical` requires a host `block-size` so the viewport has something to clip against. */
  @property({ type: String, reflect: true })
  orientation: VuCarouselOrientation = "horizontal";

  /** Accessible name for the carousel — required by the WAI-ARIA carousel pattern (the screen reader needs to know the *purpose* of the carousel). */
  @property({ type: String })
  label = "";

  /** Previous control name; empty uses the locale catalog. */
  @property({ type: String })
  prevLabel = "";

  /** Next control name; empty uses the locale catalog. */
  @property({ type: String })
  nextLabel = "";

  /** Dot picker group name; empty uses the locale catalog. */
  @property({ type: String })
  dotsLabel = "";

  /** Show a loading overlay (spinner + dimmed surface) and mark the host `aria-busy`. */
  @property({ type: Boolean, reflect: true })
  loading = false;

  /** Number of slides assigned to the default slot — derived, not user-set. */
  @state()
  private _slideCount = 0;

  /** True while the user is actively dragging — used for both visual (no transition) and to suppress click-through on bullets. */
  @state()
  _isDragging = false;

  /** Pixel offset added to the track during drag, on top of the index-based transform. */
  @state()
  _dragOffset = 0;

  @query("slot:not([name])")
  private _slot!: HTMLSlotElement | null;

  @query('[part="track"]')
  private _track!: HTMLElement | null;

  @query('[part="viewport"]')
  _viewport!: HTMLElement | null;

  /** True while the autoplay timer is running; drives `aria-live="off"` on the live region. */
  @state()
  private _autoplayRunning = false;

  /** User stopped rotation with the pause/play control (WCAG 2.2.2). */
  @state()
  private _rotationPaused = false;

  @query('[part="rotation"]')
  private _rotationButton!: HTMLButtonElement | null;

  private _autoplay = createCarouselAutoplayState((running) => {
    this._autoplayRunning = running;
  });

  /** Latched once the no-label dev warning has fired so we don't spam the console on every render. */
  _dragStartX = 0;
  _dragStartY = 0;
  _dragPointerId: number | null = null;
  _dragMoved = false;
  _dragBase = 0;
  _slideTravel = 0;
  readonly _swipe = new SwipeSpeed();
  private readonly _dotsMotion = new CarouselDotsMotion(() => this.renderRoot);

  override connectedCallback(): void {
    super.connectedCallback();
    this.addEventListener("keydown", this._onKeydown);
    connectCarouselAutoplay(this, this._autoplay, this._onReducedMotion, this._onVisibilityChange);
  }

  override disconnectedCallback(): void {
    this.removeEventListener("keydown", this._onKeydown);
    disconnectCarouselAutoplay(this._autoplay, this._onReducedMotion, this._onVisibilityChange);
    this._dotsMotion.stop();
    super.disconnectedCallback();
  }

  override firstUpdated(): void {
    queueMicrotask(() => this._syncSlides());
  }

  override willUpdate(changed: PropertyValues): void {
    /* Reconcile before render so the live region's politeness matches the timer state. */
    if (
      changed.has("autoplay") ||
      changed.has("interval") ||
      changed.has("loop") ||
      changed.has("pauseOnHover") ||
      changed.has("slidesPerView") ||
      changed.has("_slideCount")
    ) {
      reconcileCarouselAutoplay(this._autoplay, this);
    }
  }

  override updated(changed: PropertyValues): void {
    /* `_slideCount` too: the first update runs before slides are counted (clamped to 0),
       and slide removal can shrink `maxIndex` below the current index. */
    if (changed.has("index") || changed.has("slidesPerView") || changed.has("_slideCount")) {
      this.style.setProperty("--carousel-index", String(this.clampedIndex));
      this.style.setProperty("--carousel-slides-per-view", String(this._slidesPerView));
    }
    /* Relay every update so @localized() locale swaps refresh slide labels. */
    if (this._slideCount > 0) {
      this._syncItems();
    }
    if (changed.has("_isDragging") || changed.has("_dragOffset")) {
      syncCarouselDragTransform(this, this._track);
    }
    if (changed.has("_isDragging")) {
      this.toggleAttribute("dragging", this._isDragging);
    }
    this._moveDots(changed);
    this._applyHostA11y();
  }

  /** The dots follow the slides: with the finger, then to the page they settle on. */
  private _moveDots(changed: PropertyValues): void {
    if (this._isDragging) {
      const offset = this._dragBase + this._dragOffset;
      if (!(this._dragMoved || this._dragBase) || !offset || !this._slideTravel) return;
      const rtl = this.orientation === "horizontal" && resolveIsRtl(this);
      const step = offset > 0 === rtl ? 1 : -1;
      const index = this.clampedIndex;
      const slides = Math.min(this._slidesToScroll, step > 0 ? this._maxIndex - index : index);
      const progress = slides ? Math.abs(offset) / (slides * this._slideTravel) : 0;
      this._dotsMotion.stretch(step, Math.min(1, progress));
      return;
    }
    /* Not from a swipe, so nothing carries on. */
    if (changed.has("index") && !changed.has("_isDragging")) clearCarouselSettle(this._track);
    this._dotsMotion.settle(changed.has("index") || changed.has("_isDragging"), this._track);
  }

  /** Distance between two slides (px). */
  _measureTravel(): number {
    const [first, second] = getCarouselItems(this._slot).map((item) =>
      item.getBoundingClientRect(),
    );
    if (!first || !second) return 0;
    return Math.abs(
      this.orientation === "horizontal" ? second.left - first.left : second.top - first.top,
    );
  }

  /** `slidesPerView` as laid out: finite and at least 1 (fractional "peek" values are kept for CSS). */
  private get _slidesPerView(): number {
    const v = Number(this.slidesPerView);
    return Number.isFinite(v) && v >= 1 ? v : 1;
  }

  /** Whole slides at least partly visible — the index window that is not inert. */
  private get _visibleSlots(): number {
    return Math.ceil(this._slidesPerView);
  }

  /** `slidesToScroll` as an integer step of at least 1. */
  private get _slidesToScroll(): number {
    const v = Math.floor(Number(this.slidesToScroll));
    return Number.isFinite(v) && v >= 1 ? v : 1;
  }

  /** Last reachable integer index (a fractional `slidesPerView` rounds up so the last slide is fully reachable). */
  private get _maxIndex(): number {
    return Math.max(0, Math.ceil(this._slideCount - this._slidesPerView));
  }

  /** `index` as an integer clamped to `[0, maxIndex]`; a non-numeric `index` (NaN) reads as 0. */
  get clampedIndex(): number {
    const i = Math.trunc(Number(this.index));
    return Math.max(0, Math.min(Number.isFinite(i) ? i : 0, this._maxIndex));
  }

  get maxIndex(): number {
    return this._maxIndex;
  }

  get isStatic(): boolean {
    return this._slideCount <= this._slidesPerView;
  }

  next(): void {
    if (this.isStatic) return;
    const next = this.clampedIndex + this._slidesToScroll;
    const target = next > this._maxIndex ? (this.loop ? 0 : this._maxIndex) : next;
    this._setIndex(target);
  }

  prev(): void {
    if (this.isStatic) return;
    const prev = this.clampedIndex - this._slidesToScroll;
    const target = prev < 0 ? (this.loop ? this._maxIndex : 0) : prev;
    this._setIndex(target);
  }

  goTo(target: number): void {
    if (this.isStatic) return;
    const t = Math.trunc(Number(target));
    if (!Number.isFinite(t)) return;
    this._setIndex(Math.max(0, Math.min(t, this._maxIndex)));
  }

  play(): void {
    this._setRotationPaused(false);
    this.autoplay = true;
  }

  private _setRotationPaused(paused: boolean): void {
    this._rotationPaused = paused;
    this._autoplay.userPaused = paused;
    reconcileCarouselAutoplay(this._autoplay, this);
  }

  private _onRotationClick = (): void => {
    this._setRotationPaused(!this._rotationPaused);
  };

  pause(): void {
    this.autoplay = false;
  }

  private _setIndex(value: number): void {
    const previous = this.index;
    if (value === previous) return;
    this.index = value;
    this.dispatchEvent(
      new CustomEvent<VuCarouselChangeDetail>("vu-change", {
        detail: { index: value, previous },
        bubbles: true,
        composed: true,
      }),
    );
  }

  private _onSlotChange = (): void => {
    this._syncSlides();
  };

  private _slideAriaLabel(index: number, total: number): string {
    return String(
      msg(str`${index + 1} of ${total}`, {
        desc: "Carousel slide position announced on each slide.",
      }),
    );
  }

  private _syncSlides(): void {
    const items = getCarouselItems(this._slot);
    const previousCount = this._slideCount;
    this._slideCount = items.length;
    /* Slides were removed past the current index: normalize so `index` matches what is shown.
       (Growth is left alone so an initial `index` survives slides arriving incrementally.) */
    if (items.length > 0 && items.length < previousCount && this.index > this._maxIndex) {
      this._setIndex(this._maxIndex);
    }
    this._syncItems();
  }

  private _syncItems(): void {
    const items = getCarouselItems(this._slot);
    const slideRole = String(msg("slide", { desc: "ARIA role description for a carousel slide." }));
    const start = this.clampedIndex;
    const end = start + this._visibleSlots;
    this._keepFocusInside(items, start, end);
    syncCarouselItems(items, {
      slideRole,
      positionLabel: (i, total) => this._slideAriaLabel(i, total),
      start,
      end,
      orientation: this.orientation,
    });
  }

  /** Moves focus to the viewport before the slide that holds it turns inert (which drops focus). */
  private _keepFocusInside(items: VuCarouselItem[], start: number, end: number): void {
    const losesFocus = items.some((item, i) => {
      if (!item.inView || (i >= start && i < end)) return false;
      const active = (item.getRootNode() as Document | ShadowRoot).activeElement;
      return !!active && item.contains(active);
    });
    const viewport = this._viewport;
    if (!losesFocus || !viewport) return;
    /* Focusable only while focused, so a click on a slide never focuses the viewport. */
    viewport.tabIndex = -1;
    viewport.addEventListener("blur", () => viewport.removeAttribute("tabindex"), { once: true });
    viewport.focus({ preventScroll: true });
  }

  private _onReducedMotion = (): void => {
    reconcileCarouselAutoplay(this._autoplay, this);
  };

  private _onVisibilityChange = (): void => {
    reconcileCarouselAutoplay(this._autoplay, this);
  };

  private _onMouseEnter = (): void => {
    onCarouselMouseEnter(this._autoplay, this);
  };

  private _onMouseLeave = (): void => {
    onCarouselMouseLeave(this._autoplay, this);
  };

  private _onFocusIn = (event: FocusEvent): void => {
    /* Focus on the rotation control itself must not pause rotation, or "Start" could never resume it. */
    if (this._rotationButton && event.composedPath()[0] === this._rotationButton) {
      this._autoplay.focused = false;
      reconcileCarouselAutoplay(this._autoplay, this);
      return;
    }
    onCarouselFocusIn(this._autoplay, this);
  };

  private _onFocusOut = (event: FocusEvent): void => {
    onCarouselFocusOut(
      this._autoplay,
      this,
      event.relatedTarget,
      (node) => this.contains(node) || this.renderRoot.contains(node),
    );
  };

  private _onKeydown = (event: KeyboardEvent): void => {
    /* A control inside the slide already used the key, or it is a browser shortcut (Alt+Left). */
    if (event.defaultPrevented) return;
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    /* Use the real origin (composedPath) — `event.target` is retargeted to custom-element
       hosts like `<vu-input>`, which would hide the inner text field. */
    const target = event.composedPath()[0];
    const isFormField =
      target instanceof HTMLInputElement ||
      target instanceof HTMLTextAreaElement ||
      target instanceof HTMLSelectElement ||
      (target instanceof HTMLElement &&
        (target.isContentEditable || ARROW_KEY_ROLES.has(target.getAttribute("role") ?? "")));
    if (isFormField) return;

    const isHorizontal = this.orientation === "horizontal";
    /* APG: horizontal arrows follow reading direction (ArrowLeft advances in RTL). */
    const rtl = isHorizontal && resolveIsRtl(this);
    const prevKeys = isHorizontal ? [rtl ? "ArrowRight" : "ArrowLeft"] : ["ArrowUp"];
    const nextKeys = isHorizontal ? [rtl ? "ArrowLeft" : "ArrowRight"] : ["ArrowDown"];

    if (prevKeys.includes(event.key)) {
      event.preventDefault();
      this.prev();
    } else if (nextKeys.includes(event.key)) {
      event.preventDefault();
      this.next();
    } else if (event.key === "Home") {
      event.preventDefault();
      this.goTo(0);
    } else if (event.key === "End") {
      event.preventDefault();
      this.goTo(this._maxIndex);
    } else {
      return;
    }
    /* Keys pressed on a page dot move focus with the page, so the focused dot is the current one. */
    if (target instanceof HTMLElement && target.matches('[part~="dot"]')) {
      void this.updateComplete.then(() =>
        this.renderRoot.querySelector<HTMLElement>('[part~="dot-active"]')?.focus(),
      );
    }
  };

  private _onPointerDown = (event: PointerEvent): void => {
    onCarouselPointerDown(this, event, isCarouselDragControlTarget, this._track);
  };

  private _onPointerMove = (event: PointerEvent): void => {
    onCarouselPointerMove(this, event);
  };

  private _onPointerUp = (event: PointerEvent): void => {
    onCarouselPointerUp(this, event, this._track);
  };

  private _onPointerCancel = (event: PointerEvent): void => {
    onCarouselPointerCancel(this, event);
  };

  /** Not captured yet (no drag): a press that leaves the viewport is over. */
  private _onPointerLeave = (event: PointerEvent): void => {
    if (!this._dragMoved) onCarouselPointerCancel(this, event);
  };

  private _onClickCapture = {
    handleEvent: (event: MouseEvent): void => onCarouselClickCapture(this, event),
    capture: true,
  };

  /** Native image/link drag would steal the pointer (`pointercancel`) and kill the swipe. */
  private _onDragStart = (event: DragEvent): void => {
    if (!this.isStatic) event.preventDefault();
  };

  private _controlsContext(): CarouselControlsRenderContext {
    return {
      controls: this.controls,
      orientation: this.orientation,
      index: this.clampedIndex,
      maxIndex: this._maxIndex,
      loop: this.loop,
      slidesPerView: this._visibleSlots,
      slidesToScroll: this._slidesToScroll,
      slideCount: this._slideCount,
      isStatic: this.isStatic,
      loading: this.loading,
      autoplayRunning: this._autoplayRunning,
      focusedPart: this.shadowRoot?.activeElement?.getAttribute("part") ?? null,
      prevLabel: this.prevLabel,
      nextLabel: this.nextLabel,
      dotsLabel: this.dotsLabel,
      prev: () => this.prev(),
      next: () => this.next(),
      goTo: (target) => this.goTo(target),
      onArrowBlur: () => this.requestUpdate(),
    };
  }

  override render() {
    const ctx = this._controlsContext();
    /* eslint-disable lit-a11y/click-events-have-key-events -- the click listener only cancels the click that ends a drag */
    return html`
      <div
        part="base"
        @mouseenter=${this._onMouseEnter}
        @mouseleave=${this._onMouseLeave}
        @focusin=${this._onFocusIn}
        @focusout=${this._onFocusOut}
      >
        ${this._renderRotationControl()}
        <div
          part="viewport"
          @pointerdown=${this._onPointerDown}
          @pointermove=${this._onPointerMove}
          @pointerup=${this._onPointerUp}
          @pointercancel=${this._onPointerCancel}
          @pointerleave=${this._onPointerLeave}
          @click=${this._onClickCapture}
          @dragstart=${this._onDragStart}
        >
          <div part="track">
            <slot @slotchange=${this._onSlotChange}></slot>
          </div>
          ${
            this.loading
              ? html`
                  <div part="loading" aria-hidden="true">
                    <div part="spinner"></div>
                  </div>
                `
              : nothing
          }
        </div>
        ${renderCarouselArrows(ctx)} ${renderCarouselDots(ctx)} ${renderCarouselLive(ctx)}
      </div>
    `;
    /* eslint-enable lit-a11y/click-events-have-key-events */
  }

  /** APG rotation control: first focusable element whenever autoplay is enabled (WCAG 2.2.2). */
  private _renderRotationControl() {
    if (!this.autoplay || this.isStatic) return nothing;
    const paused = this._rotationPaused;
    const label = paused
      ? msg("Start slide rotation", { desc: "Accessible name for the carousel play control." })
      : msg("Stop slide rotation", { desc: "Accessible name for the carousel pause control." });
    return html`
      <button type="button" part="rotation" aria-label=${label} @click=${this._onRotationClick}>
        <vu-icon icon=${paused ? ICONS.play : ICONS.pause} aria-hidden="true"></vu-icon>
      </button>
    `;
  }

  private _applyHostA11y(): void {
    const trimmedLabel = this.label.trim();
    const consumerSetRole = this.hasAttribute("role");
    if (!consumerSetRole) {
      this.setAttribute("role", trimmedLabel ? "region" : "group");
    }
    if (!this.hasAttribute("aria-roledescription")) {
      this.setAttribute(
        "aria-roledescription",
        String(msg("carousel", { desc: "ARIA role description for a carousel." })),
      );
    }
    if (trimmedLabel) {
      this.setAttribute("aria-label", trimmedLabel);
    } else {
      this.removeAttribute("aria-label");
      if (!consumerSetRole) {
        devWarnOnceForHost(
          this,
          "missing-label",
          "<vu-carousel> is missing the `label` property. The WAI-ARIA carousel pattern requires an accessible name. Without one the carousel is downgraded to role='group' for AT.",
        );
      }
    }
    if (this.loading) {
      this.setAttribute("aria-busy", "true");
    } else {
      this.removeAttribute("aria-busy");
    }
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "vu-carousel": VuCarousel;
  }
}
