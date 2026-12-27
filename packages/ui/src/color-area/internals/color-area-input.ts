import { clamp } from "../../internals/utils/color-conversion.js";
import { captureThumb } from "../../internals/utils/thumb-glide.js";
import type { VuColorAreaChannel } from "../color-area.types.js";
import {
  colorAreaDeltaNative,
  colorAreaIsHsl,
  colorAreaPctToNative,
  composeColorAreaRgb,
  effectiveColorAreaAxes,
  isColorAreaRgbChannel,
  readColorAreaIdle,
  usesColorAreaRgbAxes,
  type ColorAreaAxisState,
} from "./color-area-axes.js";
import {
  commitHsAxes,
  commitRgb,
  rgbFromProps,
  type ColorAreaChannelPatch,
} from "./color-area-model.js";

export interface ColorAreaInputHost {
  disabled: boolean;
  readonly: boolean;
  step: number;
  _base: HTMLElement | null;
  _dragPointerId: number | null;
  _isDragging: boolean;
  readonly updateComplete: Promise<boolean>;
  _axisState(): ColorAreaAxisState;
  _applyChannelPatch(patch: ColorAreaChannelPatch): void;
  _emit(type: "vu-input" | "vu-change"): void;
  focus(): void;
}

export function applyPlaneFromPointer(
  state: ColorAreaAxisState,
  xPct: number,
  yPct: number,
): ColorAreaChannelPatch {
  const { x, y } = effectiveColorAreaAxes(state);
  const xv = colorAreaPctToNative(x, xPct);
  const yv = colorAreaPctToNative(y, yPct);
  return commitAxes(state, x, y, xv, yv);
}

/** HSB / HSL planes write axis channels directly; only RGB-cube planes go through RGB. */
function commitAxes(
  state: ColorAreaAxisState,
  x: VuColorAreaChannel,
  y: VuColorAreaChannel,
  xv: number,
  yv: number,
): ColorAreaChannelPatch {
  if (usesColorAreaRgbAxes(state)) {
    return commitRgb(state, composeColorAreaRgb(state, x, y, xv, yv));
  }
  return commitHsAxes(state, x, y, xv, yv);
}

export function applyDeltaToAxes(
  state: ColorAreaAxisState,
  xch: VuColorAreaChannel,
  ych: VuColorAreaChannel,
  dx: number,
  dy: number,
): ColorAreaChannelPatch {
  const usesRgb = usesColorAreaRgbAxes(state);
  const isHsl = colorAreaIsHsl(state.colorSpace);
  if (!usesRgb && !isHsl) {
    const clampHs = (c: VuColorAreaChannel, v: number): number => {
      if (c === "hue") return clamp(Math.round(v), 0, 360);
      return clamp(Math.round(v), 0, 100);
    };
    const next = { ...state };
    const bump = (ch: VuColorAreaChannel, delta: number): void => {
      if (delta === 0) return;
      const idle = readColorAreaIdle(state, ch);
      const value = clampHs(ch, idle + delta);
      switch (ch) {
        case "hue":
          next.hue = value;
          break;
        case "saturation":
          next.saturation = value;
          break;
        case "brightness":
        case "lightness":
          next.brightness = value;
          break;
      }
    };
    bump(xch, dx);
    bump(ych, dy);
    const rgb = rgbFromProps(next);
    return {
      ...next,
      red: rgb.r,
      green: rgb.g,
      blue: rgb.b,
    };
  }
  const clampHs = (c: VuColorAreaChannel, v: number): number => {
    if (c === "hue") return clamp(v, 0, 360);
    return clamp(v, 0, 100);
  };
  const xv0 = readColorAreaIdle(state, xch) + dx;
  const yv0 = readColorAreaIdle(state, ych) + dy;
  const nx = isColorAreaRgbChannel(xch) ? clamp(xv0, 0, 255) : clampHs(xch, xv0);
  const ny = isColorAreaRgbChannel(ych) ? clamp(yv0, 0, 255) : clampHs(ych, yv0);
  return commitAxes(state, xch, ych, nx, ny);
}

export function snapAxisMinMax(
  state: ColorAreaAxisState,
  which: "x" | "y",
  toMax: boolean,
): ColorAreaChannelPatch {
  const { x, y } = effectiveColorAreaAxes(state);
  const snap = (ch: VuColorAreaChannel): number => {
    if (toMax) {
      return isColorAreaRgbChannel(ch) ? 255 : ch === "hue" ? 360 : 100;
    }
    return 0;
  };
  const xv = which === "x" ? snap(x) : readColorAreaIdle(state, x);
  const yv = which === "y" ? snap(y) : readColorAreaIdle(state, y);
  return commitAxes(state, x, y, xv, yv);
}

export function updateFromPointer(host: ColorAreaInputHost, event: PointerEvent): void {
  const surface = host._base;
  if (!surface) return;
  const rect = surface.getBoundingClientRect();
  if (rect.width === 0 || rect.height === 0) return;
  const px = clamp(event.clientX - rect.left, 0, rect.width);
  const py = clamp(event.clientY - rect.top, 0, rect.height);
  const xPct = (px / rect.width) * 100;
  const yPct = (1 - py / rect.height) * 100;
  host._applyChannelPatch(applyPlaneFromPointer(host._axisState(), xPct, yPct));
}

export function onColorAreaPointerDown(host: ColorAreaInputHost, event: PointerEvent): void {
  if (host.disabled || host.readonly) return;
  if (event.button !== 0) return;
  host._dragPointerId = event.pointerId;
  host._isDragging = true;
  host._base?.setPointerCapture?.(event.pointerId);
  host.focus();
  const slide = captureThumb(host._base?.querySelector<HTMLElement>('[part="thumb"]'));
  updateFromPointer(host, event);
  host._emit("vu-input");
  void host.updateComplete.then(slide);
}

export function onColorAreaPointerMove(host: ColorAreaInputHost, event: PointerEvent): void {
  if (!host._isDragging || event.pointerId !== host._dragPointerId) return;
  updateFromPointer(host, event);
  host._emit("vu-input");
}

export function onColorAreaPointerUp(host: ColorAreaInputHost, event: PointerEvent): void {
  if (!host._isDragging || event.pointerId !== host._dragPointerId) return;
  host._isDragging = false;
  host._dragPointerId = null;
  host._base?.releasePointerCapture?.(event.pointerId);
  host._emit("vu-change");
}

export function onColorAreaPointerCancel(host: ColorAreaInputHost, event: PointerEvent): void {
  if (event.pointerId !== host._dragPointerId) return;
  const wasDragging = host._isDragging;
  host._isDragging = false;
  host._dragPointerId = null;
  /* The color already changed through vu-input; commit it so vu-change listeners see it. */
  if (wasDragging) host._emit("vu-change");
}

function channelsDiffer(a: ColorAreaAxisState, b: ColorAreaAxisState): boolean {
  return (
    a.hue !== b.hue ||
    a.saturation !== b.saturation ||
    a.brightness !== b.brightness ||
    a.red !== b.red ||
    a.green !== b.green ||
    a.blue !== b.blue
  );
}

export function onColorAreaKeydown(host: ColorAreaInputHost, event: KeyboardEvent): void {
  if (host.disabled || host.readonly) return;
  const baseStep = Math.max(0.01, host.step);
  const fine = event.shiftKey ? baseStep * 10 : baseStep;
  const state = host._axisState();
  const { x, y } = effectiveColorAreaAxes(state);
  let dx = 0;
  let dy = 0;
  let handled = true;
  switch (event.key) {
    case "ArrowRight":
      dx = colorAreaDeltaNative(x, fine);
      break;
    case "ArrowLeft":
      dx = -colorAreaDeltaNative(x, fine);
      break;
    case "ArrowUp":
      dy = colorAreaDeltaNative(y, fine);
      break;
    case "ArrowDown":
      dy = -colorAreaDeltaNative(y, fine);
      break;
    case "PageUp":
      dy = colorAreaDeltaNative(y, baseStep * 10);
      break;
    case "PageDown":
      dy = -colorAreaDeltaNative(y, baseStep * 10);
      break;
    case "Home":
    case "End":
      break;
    default:
      handled = false;
  }
  if (!handled) return;
  event.preventDefault();
  if (event.key === "Home" || event.key === "End") {
    host._applyChannelPatch(snapAxisMinMax(state, "x", event.key === "End"));
  } else {
    host._applyChannelPatch(applyDeltaToAxes(state, x, y, dx, dy));
  }
  /* Compare native channels, not RGB: hue / saturation moves on achromatic colors leave RGB unchanged. */
  if (channelsDiffer(state, host._axisState())) {
    host._emit("vu-input");
    host._emit("vu-change");
  }
}
