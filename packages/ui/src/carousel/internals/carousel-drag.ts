import type { VuCarouselOrientation } from "../carousel.types.js";
import { resolveIsRtl } from "../../internals/utils/dir.js";
import { parseDurationMs } from "../../internals/utils/motion.js";
import { carouselSettle, type SwipeSpeed } from "./carousel-settle.js";
import { CAROUSEL_CLICK_SLOP, carouselDragDirection } from "./carousel-slides.js";

export type CarouselDragHost = {
  orientation: VuCarouselOrientation;
  readonly isStatic: boolean;
  _viewport: HTMLElement | null;
  _isDragging: boolean;
  _dragOffset: number;
  _dragPointerId: number | null;
  _dragStartX: number;
  _dragStartY: number;
  /** The press moved far enough to be a drag; the click that follows must not reach the slide. */
  _dragMoved: boolean;
  readonly _swipe: SwipeSpeed;
  /** Distance between two slides (px), measured when the drag starts. */
  _slideTravel: number;
  readonly clampedIndex: number;
  /** Where the slides still were on their way when the drag took over (px). */
  _dragBase: number;
  _measureTravel(): number;
  prev(): void;
  next(): void;
  requestUpdate(): void;
};

export function onCarouselPointerDown(
  host: CarouselDragHost,
  event: PointerEvent,
  isControlTarget: (path: EventTarget[]) => boolean,
  track: HTMLElement | null = null,
): void {
  host._dragMoved = false;
  if (event.button !== 0) return;
  if (isControlTarget(event.composedPath())) return;
  if (host.isStatic) return;

  host._dragPointerId = event.pointerId;
  host._dragStartX = event.clientX;
  host._dragStartY = event.clientY;
  host._dragOffset = 0;
  host._isDragging = true;
  host._dragBase = 0;
  host._swipe.start(0, event.timeStamp);
  if (track?.getAnimations?.().length) {
    /* Caught while the slides settle: they stop under the finger instead of jumping to the end. */
    const live = new DOMMatrixReadOnly(getComputedStyle(track).transform);
    const horizontal = host.orientation === "horizontal";
    const dir = horizontal && resolveIsRtl(host._viewport) ? 1 : -1;
    host._slideTravel = host._measureTravel();
    host._dragBase =
      (horizontal ? live.m41 : live.m42) - dir * host.clampedIndex * host._slideTravel;
  }
  clearCarouselSettle(track);
  host.requestUpdate();
}

export function onCarouselPointerMove(host: CarouselDragHost, event: PointerEvent): void {
  if (!host._isDragging || event.pointerId !== host._dragPointerId) return;
  host._dragOffset =
    host.orientation === "horizontal"
      ? event.clientX - host._dragStartX
      : event.clientY - host._dragStartY;
  host._swipe.move(host._dragOffset, event.timeStamp);
  if (!host._dragMoved && Math.abs(host._dragOffset) >= CAROUSEL_CLICK_SLOP) {
    host._dragMoved = true;
    host._slideTravel = host._measureTravel();
    /* Capturing on press would send a plain tap's click to the viewport instead of the link. */
    host._viewport?.setPointerCapture?.(event.pointerId);
  }
  host.requestUpdate();
}

export function onCarouselPointerUp(
  host: CarouselDragHost,
  event: PointerEvent,
  track: HTMLElement | null = null,
): void {
  if (!host._isDragging || event.pointerId !== host._dragPointerId) return;
  const delta = host._dragOffset;
  host._isDragging = false;
  host._dragOffset = 0;
  host._dragPointerId = null;
  if (host._dragMoved) host._viewport?.releasePointerCapture?.(event.pointerId);

  const rtl = host.orientation === "horizontal" && resolveIsRtl(host._viewport);
  const nav = carouselDragDirection(delta, rtl);
  const from = host.clampedIndex;
  if (nav === "prev") host.prev();
  else if (nav === "next") host.next();
  if (track) {
    const travel = (host.clampedIndex - from) * host._slideTravel * (rtl ? 1 : -1);
    const own = parseDurationMs(getComputedStyle(track).getPropertyValue("--carousel-duration"));
    const settle = carouselSettle(
      host._swipe.release(event.timeStamp),
      travel - delta - host._dragBase,
      own,
    );
    if (settle) {
      track.style.setProperty("--_settle-duration", `${settle.durationMs}ms`);
      track.style.setProperty("--_settle-easing", settle.easing);
    }
  }
  host.requestUpdate();
}

export function onCarouselPointerCancel(host: CarouselDragHost, event: PointerEvent): void {
  if (event.pointerId !== host._dragPointerId) return;
  host._isDragging = false;
  host._dragOffset = 0;
  host._dragPointerId = null;
  host.requestUpdate();
}

/** Cancels the click a drag ends with; keyboard and scripted clicks (`detail` 0) pass through. */
export function onCarouselClickCapture(host: CarouselDragHost, event: MouseEvent): void {
  if (!host._dragMoved) return;
  host._dragMoved = false;
  if (event.detail === 0) return;
  event.preventDefault();
  event.stopPropagation();
}

/** The next move starts from rest again, on the theme's own curve. */
export function clearCarouselSettle(track: HTMLElement | null): void {
  track?.style.removeProperty("--_settle-duration");
  track?.style.removeProperty("--_settle-easing");
}

export function syncCarouselDragTransform(host: CarouselDragHost, track: HTMLElement | null): void {
  if (host._isDragging) {
    const axis = host.orientation === "horizontal" ? "X" : "Y";
    track?.style.setProperty(
      "transform",
      /* Same --vu-dir sign as the stylesheet; the pointer offset is physical in both directions. */
      `translate${axis}(calc(-1 * var(--vu-dir, 1) * var(--carousel-index) * (var(--carousel-slide-basis) + var(--carousel-gap)) + ${host._dragBase + host._dragOffset}px))`,
    );
  } else {
    track?.style.removeProperty("transform");
  }
}
