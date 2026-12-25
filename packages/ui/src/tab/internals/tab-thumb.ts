import {
  motionDurationMs,
  prefersReducedMotion,
  readMotionDurationMs,
  readMotionEasing,
} from "../../internals/utils/motion.js";
import { canUseRaf, canUseResizeObserver, isClient } from "../../internals/utils/env.js";

/** Surface the indicator positioner reads and mutates on the host. */
export type TabThumbHost = {
  readonly renderRoot: HTMLElement | DocumentFragment;
  readonly shadowRoot: ShadowRoot | null;
  readonly index: number;
  readonly ready: boolean;
  readonly initialRenderComplete: boolean;
  isConnected: boolean;
  closest(selector: string): Element | null;
  /** Active segment node for indicator measurement (`.btn` or `<vu-tab-item>`). */
  segmentAt(index: number): HTMLElement | null;
};

type ThumbState = {
  animation?: Animation;
  updateScheduled: boolean;
  zeroSizeRetries: number;
  windowResizeTimeout?: number;
  fontsHooked?: boolean;
};

const thumbStateByHost = new WeakMap<object, ThumbState>();

const INDICATOR_VARS = {
  x: "--tab-indicator-x",
  y: "--tab-indicator-y",
  w: "--tab-indicator-w",
  h: "--tab-indicator-h",
  opacity: "--tab-indicator-opacity",
} as const;

function thumbState(host: object): ThumbState {
  let state = thumbStateByHost.get(host);
  if (!state) {
    state = { updateScheduled: false, zeroSizeRetries: 0 };
    thumbStateByHost.set(host, state);
  }
  return state;
}

/** Writes measured indicator geometry to track CSS variables. */
export function applyTabIndicatorVars(
  wrap: HTMLElement,
  x: number,
  y: number,
  width: number,
  height: number,
  opacity: number,
): void {
  wrap.style.setProperty(INDICATOR_VARS.x, `${x}px`);
  wrap.style.setProperty(INDICATOR_VARS.y, `${y}px`);
  wrap.style.setProperty(INDICATOR_VARS.w, `${width}px`);
  wrap.style.setProperty(INDICATOR_VARS.h, `${height}px`);
  wrap.style.setProperty(INDICATOR_VARS.opacity, String(opacity));
}

/** True when the host is visible enough to measure indicator geometry. */
export function isTabVisible(host: TabThumbHost): boolean {
  if (!host.isConnected) return false;
  if (host instanceof Element) {
    const style = window.getComputedStyle(host);
    if (style.display === "none" || style.visibility === "hidden") return false;
  }
  const dialog = host.closest("vu-dialog, dialog");
  if (dialog && !dialog.hasAttribute("open")) return false;
  return true;
}

/** Parses a computed pixel length; treats `auto` / empty as 0. */
function cssPx(value: string): number {
  const n = Number.parseFloat(value);
  return Number.isFinite(n) ? n : 0;
}

/** True when the indicator already has a visible box we can animate from. */
function hasVisibleThumbGeometry(indicator: HTMLElement): boolean {
  const cs = getComputedStyle(indicator);
  return cssPx(cs.opacity) > 0.01 && cssPx(cs.width) > 1 && cssPx(cs.height) > 1;
}

/** Coalesces indicator layout work to the next animation frame. */
export function scheduleTabThumbUpdate(host: TabThumbHost): void {
  if (!canUseRaf()) return;
  const state = thumbState(host);
  if (state.updateScheduled) return;
  state.updateScheduled = true;
  requestAnimationFrame(() => {
    state.updateScheduled = false;
    positionTabThumb(host);
  });
}

/** Positions the sliding indicator behind the active segment (WAAPI + CSS var track). */
export function positionTabThumb(host: TabThumbHost): void {
  if (!isClient()) return;
  const root = host.shadowRoot ?? host.renderRoot;
  if (!root || typeof root.querySelector !== "function") return;
  const wrap = root.querySelector(".wrap") as HTMLElement | null;
  const active = host.segmentAt(host.index);
  const indicator = wrap?.querySelector(".indicator") as HTMLElement | null;
  const state = thumbState(host);

  if (!wrap || !indicator || !host.ready) {
    if (host.initialRenderComplete && host.isConnected) {
      scheduleTabThumbUpdate(host);
    }
    return;
  }

  if (!active) {
    state.animation?.cancel();
    state.animation = undefined;
    applyTabIndicatorVars(wrap, 0, 0, 0, 0, 0);
    return;
  }

  if (!isTabVisible(host)) {
    state.animation?.cancel();
    state.animation = undefined;
    applyTabIndicatorVars(wrap, 0, 0, 0, 0, 0);
    return;
  }

  const wrapRect = wrap.getBoundingClientRect();
  const activeRect = active.getBoundingClientRect();

  if (
    wrapRect.width === 0 ||
    wrapRect.height === 0 ||
    activeRect.width === 0 ||
    activeRect.height === 0
  ) {
    if (host.initialRenderComplete && host.isConnected && state.zeroSizeRetries < 8) {
      state.zeroSizeRetries += 1;
      scheduleTabThumbUpdate(host);
    }
    return;
  }
  state.zeroSizeRetries = 0;

  /* The indicator is pinned to the track's padding-box top-left corner (`top: 0; left: 0`), so
     offsets are measured from just inside the border in both writing directions (RTL included). */
  const padLeft = wrap.clientLeft || 0;
  const padTop = wrap.clientTop || 0;

  const localWidth = wrap.offsetWidth || wrapRect.width;
  const localHeight = wrap.offsetHeight || wrapRect.height;
  const scaleX = localWidth ? wrapRect.width / localWidth : 1;
  const scaleY = localHeight ? wrapRect.height / localHeight : 1;

  const xScreen = activeRect.left - wrapRect.left - padLeft * scaleX;
  const yScreen = activeRect.top - wrapRect.top - padTop * scaleY;
  const xLocal = xScreen / (scaleX || 1);
  const yLocal = yScreen / (scaleY || 1);
  const indicatorWidth = Math.max(1, activeRect.width / (scaleX || 1));
  const indicatorHeight = Math.max(1, activeRect.height / (scaleY || 1));
  const targetTransform = `translate(${xLocal}px, ${yLocal}px)`;

  /* Current visual box (mid-slide included) in track-local px: the FLIP "first". */
  const from = getComputedStyle(indicator);
  const prev = previousThumbBox(wrap, indicator, wrapRect, padLeft, padTop, scaleX, scaleY, from);
  const snapFirstLayout = !hasVisibleThumbGeometry(indicator);

  state.animation?.cancel();
  state.animation = undefined;
  applyTabIndicatorVars(wrap, xLocal, yLocal, indicatorWidth, indicatorHeight, 1);

  if (prefersReducedMotion() || snapFirstLayout) {
    return;
  }

  /* The slide animates translate AND the real width/height (not scale): a non-uniform scale
     squashes the capsule's rounded ends whenever neighbouring segments differ in size, so the
     thumb never stays a true shape mid-flight. The box is one small absolutely-positioned element,
     so the layout cost is negligible, and the interrupt path (previousThumbBox) reads the live box. */
  const scope = host instanceof Element ? host : null;
  const duration = motionDurationMs(readMotionDurationMs(scope, "normal"));
  const easing = readMotionEasing(scope, "interactive");
  const keyframes: Keyframe[] = [
    {
      transform: `translate(${prev.x}px, ${prev.y}px)`,
      width: `${prev.w > 0 ? prev.w : indicatorWidth}px`,
      height: `${prev.h > 0 ? prev.h : indicatorHeight}px`,
      opacity: cssPx(from.opacity),
    },
    {
      transform: targetTransform,
      width: `${indicatorWidth}px`,
      height: `${indicatorHeight}px`,
      opacity: 1,
    },
  ];

  state.animation = indicator.animate(keyframes, { duration, easing });
}

type ThumbBox = { x: number; y: number; w: number; h: number };

/** The indicator's current visual box in track-local px (reads the rect while it animates). */
function previousThumbBox(
  wrap: HTMLElement,
  indicator: HTMLElement,
  wrapRect: DOMRect,
  padLeft: number,
  padTop: number,
  scaleX: number,
  scaleY: number,
  from: CSSStyleDeclaration,
): ThumbBox {
  const r = indicator.getBoundingClientRect();
  if (r.width > 0 && r.height > 0) {
    return {
      x: (r.left - wrapRect.left) / (scaleX || 1) - padLeft,
      y: (r.top - wrapRect.top) / (scaleY || 1) - padTop,
      w: r.width / (scaleX || 1),
      h: r.height / (scaleY || 1),
    };
  }
  return {
    x: cssPx(wrap.style.getPropertyValue(INDICATOR_VARS.x)),
    y: cssPx(wrap.style.getPropertyValue(INDICATOR_VARS.y)),
    w: cssPx(from.width),
    h: cssPx(from.height),
  };
}

/** Wires ResizeObserver, IntersectionObserver, and window resize to indicator updates. */
export function connectTabThumbObservers(
  host: TabThumbHost & HTMLElement,
  onUpdate: () => void,
):
  | {
      disconnect(): void;
      onWindowResize(): void;
    }
  | undefined {
  if (!canUseResizeObserver() || !canUseRaf()) {
    return undefined;
  }

  const state = thumbState(host);
  const resizeObserver = new ResizeObserver(() => {
    onUpdate();
  });

  const intersectionObserver = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) onUpdate();
      }
    },
    { threshold: 0.1 },
  );

  requestAnimationFrame(() => {
    resizeObserver.observe(host);
    const wrap = host.shadowRoot?.querySelector(".wrap");
    if (wrap instanceof Element) resizeObserver.observe(wrap);
    intersectionObserver.observe(host);
    onUpdate();
    if (!state.fontsHooked && document.fonts?.ready) {
      state.fontsHooked = true;
      void document.fonts.ready.then(() => {
        if (host.isConnected) onUpdate();
      });
    }
  });

  return {
    disconnect() {
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      state.animation?.cancel();
      if (state.windowResizeTimeout) window.clearTimeout(state.windowResizeTimeout);
    },
    onWindowResize() {
      if (state.windowResizeTimeout) {
        window.clearTimeout(state.windowResizeTimeout);
      }
      state.windowResizeTimeout = window.setTimeout(() => {
        state.windowResizeTimeout = undefined;
        onUpdate();
      }, 50);
    },
  };
}

/** Clears indicator animation state when the host disconnects. */
export function disconnectTabThumb(host: object): void {
  const state = thumbStateByHost.get(host);
  state?.animation?.cancel();
  thumbStateByHost.delete(host);
}
