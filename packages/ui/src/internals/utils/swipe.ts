/** Movement (px) before a press can become a swipe, so taps stay taps. */
const SLOP_PX = 10;
/** Samples older than this (ms) before the release do not count toward its velocity. */
const VELOCITY_WINDOW_MS = 100;
/** Shortest time (ms) a velocity is measured over: one frame. */
const MIN_ELAPSED_MS = 16;
/** How far ahead (ms) a release is projected: a short flick counts like a longer drag. */
const PROJECT_MS = 120;

/** Controls that use a sideways drag themselves, or that hold selectable text. */
const OWN_GESTURE =
  'input, textarea, select, [contenteditable]:not([contenteditable="false"]), [role="slider"], [role="scrollbar"], [role="separator"]';

export type HorizontalSwipeHandlers = {
  /** False leaves this press alone. */
  canStart?: () => boolean;
  /** The finger is `dx` px (physical, right is positive) from where the swipe began. */
  onMove: (dx: number) => void;
  /** Finger lifted; `projected` is where the momentum would have carried it. */
  onEnd: (dx: number, projected: number) => void;
  /** The browser or a second finger took over: go back to rest. */
  onCancel: () => void;
};

/** True when something between the pressed node and `boundary` needs sideways movement itself. */
function claimsSideways(path: readonly EventTarget[], boundary: Element): boolean {
  for (const node of path) {
    if (node === boundary) return false;
    if (!(node instanceof Element)) continue;
    if (node.matches(OWN_GESTURE)) return true;
    const style = getComputedStyle(node);
    /* A widget that limits touch panning (slider, carousel, map, swipe row) handles the rest itself. */
    if (/none|pan-y|pan-up|pan-down/.test(style.touchAction ?? "")) return true;
    if (/auto|scroll/.test(style.overflowX) && node.scrollWidth > node.clientWidth + 1) return true;
  }
  return false;
}

function selectsTextIn(element: Element): boolean {
  const selection = element.ownerDocument.getSelection?.();
  return !!selection && !selection.isCollapsed && element.contains(selection.anchorNode);
}

/**
 * Sideways touch and pen swipes on one element. Vertical scrolling stays with the browser
 * (`touch-action: pan-y`), and nested horizontal scrollers, sliders and text selection keep their
 * own drag. The mouse is left out on purpose: dragging with it selects text.
 */
export class HorizontalSwipe {
  private _element: HTMLElement | null = null;
  private _restoreTouchAction = "";
  private _pointerId: number | null = null;
  private _path: EventTarget[] = [];
  private _x = 0;
  private _y = 0;
  private _active = false;
  private _samples: { x: number; t: number }[] = [];
  private _suppressClick = false;

  constructor(private readonly _handlers: HorizontalSwipeHandlers) {}

  /** Element the swipes are read from. */
  get element(): HTMLElement | null {
    return this._element;
  }

  /** A swipe is under way. */
  get active(): boolean {
    return this._active;
  }

  attach(element: HTMLElement | null): void {
    if (element === this._element) return;
    this.detach();
    if (!element) return;
    this._element = element;
    this._restoreTouchAction = element.style.touchAction;
    element.style.touchAction = "pan-y pinch-zoom";
    element.addEventListener("pointerdown", this._onDown);
    element.addEventListener("pointermove", this._onMove);
    element.addEventListener("pointerup", this._onUp);
    element.addEventListener("pointercancel", this._onCancel);
    element.addEventListener("click", this._onClick, true);
  }

  detach(): void {
    const element = this._element;
    if (!element) return;
    this._abort();
    this._element = null;
    this._suppressClick = false;
    element.style.touchAction = this._restoreTouchAction;
    element.removeEventListener("pointerdown", this._onDown);
    element.removeEventListener("pointermove", this._onMove);
    element.removeEventListener("pointerup", this._onUp);
    element.removeEventListener("pointercancel", this._onCancel);
    element.removeEventListener("click", this._onClick, true);
  }

  private _abort(): void {
    const wasActive = this._active;
    this._pointerId = null;
    this._active = false;
    this._path = [];
    if (wasActive) this._handlers.onCancel();
  }

  private _onDown = (event: PointerEvent): void => {
    this._suppressClick = false;
    if (this._pointerId !== null) {
      this._abort();
      return;
    }
    if (event.pointerType === "mouse" || event.button !== 0 || event.defaultPrevented) return;
    if (this._handlers.canStart?.() === false) return;
    this._pointerId = event.pointerId;
    this._path = event.composedPath();
    this._x = event.clientX;
    this._y = event.clientY;
  };

  private _onMove = (event: PointerEvent): void => {
    const element = this._element;
    if (!element || event.pointerId !== this._pointerId) return;
    if (!this._active) {
      const dx = Math.abs(event.clientX - this._x);
      const dy = Math.abs(event.clientY - this._y);
      if (dx < SLOP_PX && dy < SLOP_PX) return;
      if (dy >= dx || claimsSideways(this._path, element) || selectsTextIn(element)) {
        this._abort();
        return;
      }
      this._active = true;
      this._suppressClick = true;
      this._x = event.clientX;
      this._samples = [];
      element.setPointerCapture?.(event.pointerId);
    }
    this._samples.push({ x: event.clientX, t: event.timeStamp });
    this._handlers.onMove(event.clientX - this._x);
  };

  private _onUp = (event: PointerEvent): void => {
    if (event.pointerId !== this._pointerId) return;
    const wasActive = this._active;
    this._pointerId = null;
    this._active = false;
    this._path = [];
    if (!wasActive) return;
    const dx = event.clientX - this._x;
    const recent = this._samples.filter((s) => s.t >= event.timeStamp - VELOCITY_WINDOW_MS);
    const first = recent[0];
    const elapsed = Math.max(MIN_ELAPSED_MS, first ? event.timeStamp - first.t : 0);
    const velocity = first ? (event.clientX - first.x) / elapsed : 0;
    this._handlers.onEnd(dx, dx + velocity * PROJECT_MS);
  };

  private _onCancel = (event: PointerEvent): void => {
    if (event.pointerId === this._pointerId) this._abort();
  };

  /** The click a browser may send when a swipe lifts; keyboard and script clicks have no count. */
  private _onClick = (event: MouseEvent): void => {
    if (!this._suppressClick || event.detail === 0) return;
    this._suppressClick = false;
    event.preventDefault();
    event.stopPropagation();
  };
}
