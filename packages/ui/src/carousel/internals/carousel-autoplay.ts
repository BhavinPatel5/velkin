import { canUseDocument, isClient, isServer } from "../../internals/utils/env.js";
import { REDUCED_MOTION_QUERY } from "../../internals/utils/motion.js";

export type CarouselAutoplayHost = {
  autoplay: boolean;
  interval: number;
  loop: boolean;
  pauseOnHover: boolean;
  readonly isStatic: boolean;
  readonly clampedIndex: number;
  readonly maxIndex: number;
  next(): void;
};

export type CarouselAutoplayState = {
  timer: ReturnType<typeof setInterval> | null;
  hovered: boolean;
  focused: boolean;
  offscreen: boolean;
  /** Set by the rotation (pause/play) control; stays paused until the user restarts it. */
  userPaused: boolean;
  reducedMotionQuery: MediaQueryList | null;
  intersectionObserver: IntersectionObserver | null;
  /** Notified whenever the timer starts or stops (drives live-region politeness). */
  onRunningChange: ((running: boolean) => void) | null;
};

export function createCarouselAutoplayState(
  onRunningChange: ((running: boolean) => void) | null = null,
): CarouselAutoplayState {
  return {
    timer: null,
    hovered: false,
    focused: false,
    offscreen: false,
    userPaused: false,
    reducedMotionQuery: null,
    intersectionObserver: null,
    onRunningChange,
  };
}

export function stopCarouselAutoplay(state: CarouselAutoplayState): void {
  if (state.timer) {
    clearInterval(state.timer);
    state.timer = null;
    state.onRunningChange?.(false);
  }
}

export function reconcileCarouselAutoplay(
  state: CarouselAutoplayState,
  host: CarouselAutoplayHost,
): void {
  const wasRunning = state.timer !== null;
  if (state.timer) {
    clearInterval(state.timer);
    state.timer = null;
  }
  startIfAllowed(state, host);
  const running = state.timer !== null;
  if (running !== wasRunning) state.onRunningChange?.(running);
}

function startIfAllowed(state: CarouselAutoplayState, host: CarouselAutoplayHost): void {
  if (!host.autoplay || state.userPaused) return;
  if (state.reducedMotionQuery?.matches) return;
  if (host.isStatic) return;
  if ((state.hovered && host.pauseOnHover) || state.focused || state.offscreen) return;
  if (canUseDocument() && document.hidden) return;
  const interval = carouselEffectiveInterval(host.interval);
  if (interval <= 0) return;
  state.timer = setInterval(() => {
    if (!host.loop && host.clampedIndex >= host.maxIndex) {
      stopCarouselAutoplay(state);
      return;
    }
    host.next();
  }, interval);
}

/** Default autoplay delay (ms). */
export const CAROUSEL_DEFAULT_INTERVAL = 5000;

/**
 * Autoplay delay actually used: a non-finite value (e.g. `interval="5s"` → NaN, which
 * setInterval treats as ~0 ms) falls back to the default; `<= 0` keeps meaning "do not rotate".
 */
export function carouselEffectiveInterval(interval: number): number {
  return Number.isFinite(interval) ? interval : CAROUSEL_DEFAULT_INTERVAL;
}

export function connectCarouselAutoplay(
  host: CarouselAutoplayHost,
  state: CarouselAutoplayState,
  onReducedMotion: () => void,
  onVisibilityChange: () => void,
): void {
  if (isServer) return;

  state.reducedMotionQuery = window.matchMedia(REDUCED_MOTION_QUERY);
  state.reducedMotionQuery.addEventListener("change", onReducedMotion);
  document.addEventListener("visibilitychange", onVisibilityChange);

  if (typeof IntersectionObserver === "undefined") return;
  state.intersectionObserver = new IntersectionObserver(
    ([entry]) => {
      state.offscreen = !entry?.isIntersecting;
      reconcileCarouselAutoplay(state, host);
    },
    { threshold: 0.1 },
  );
  state.intersectionObserver.observe(host as unknown as Element);
}

export function disconnectCarouselAutoplay(
  state: CarouselAutoplayState,
  onReducedMotion: () => void,
  onVisibilityChange: () => void,
): void {
  if (isClient()) {
    state.reducedMotionQuery?.removeEventListener("change", onReducedMotion);
    document.removeEventListener("visibilitychange", onVisibilityChange);
  }
  state.intersectionObserver?.disconnect();
  state.intersectionObserver = null;
  /* A removed element gets no leave or blur event. */
  state.hovered = false;
  state.focused = false;
  stopCarouselAutoplay(state);
}

export function onCarouselMouseEnter(
  state: CarouselAutoplayState,
  host: CarouselAutoplayHost,
): void {
  state.hovered = true;
  if (host.pauseOnHover) reconcileCarouselAutoplay(state, host);
}

export function onCarouselMouseLeave(
  state: CarouselAutoplayState,
  host: CarouselAutoplayHost,
): void {
  state.hovered = false;
  if (host.pauseOnHover) reconcileCarouselAutoplay(state, host);
}

export function onCarouselFocusIn(state: CarouselAutoplayState, host: CarouselAutoplayHost): void {
  state.focused = true;
  reconcileCarouselAutoplay(state, host);
}

export function onCarouselFocusOut(
  state: CarouselAutoplayState,
  host: CarouselAutoplayHost,
  relatedTarget: EventTarget | null,
  contains: (node: Node | null) => boolean,
): void {
  if (contains(relatedTarget as Node | null)) return;
  state.focused = false;
  reconcileCarouselAutoplay(state, host);
}
