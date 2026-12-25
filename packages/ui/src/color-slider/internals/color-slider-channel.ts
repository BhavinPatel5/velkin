import {
  clamp,
  hslToRgb,
  hsvToRgb,
  parseCssColor,
  rgbToCss,
  rgbToHsl,
  rgbToHsv,
  type ParsedColor,
} from "../../internals/utils/color-conversion.js";
import { isGrayRgb } from "../../internals/utils/color-gray-hue.js";
import type {
  VuColorSliderChannel,
  VuColorSliderColor,
  VuColorSliderColorSpace,
} from "../color-slider.types.js";
import { normalizeSliderChannel, normalizeSliderColorSpace } from "./color-slider-tracks.js";

export function effectiveSliderChannel(
  space: VuColorSliderColorSpace,
  ch: VuColorSliderChannel,
): VuColorSliderChannel {
  if (ch === "lightness" && space === "hsb") return "brightness";
  if (ch === "brightness" && space === "hsl") return "lightness";
  return ch;
}

export function parseSliderColorOrFallback(value: string): ParsedColor {
  const p = parseCssColor(value);
  if (p) return p;
  return { rgb: { r: 128, g: 128, b: 128 }, alpha: 1 };
}

export function resolveSliderColorSpace(
  value: string,
  declaredSpace: VuColorSliderColorSpace | "",
  channelNorm: VuColorSliderChannel,
): VuColorSliderColorSpace {
  const declared = normalizeSliderColorSpace(declaredSpace);
  if (declared) return declared;
  const raw = value.trim().toLowerCase();
  if (raw.startsWith("hsl")) return "hsl";
  const ech = effectiveSliderChannel("hsb", channelNorm);
  if (ech === "red" || ech === "green" || ech === "blue") return "rgb";
  if (ech === "lightness") return "hsl";
  if (ech === "brightness") return "hsb";
  return "hsb";
}

/**
 * Channel state that cannot be recovered from quantized RGB: hue (lost on grays),
 * HSV saturation (lost on black), HSL saturation (lost on black / white), and the
 * last native value written for the edited channel (so sub-RGB-step moves and
 * hue 360 survive).
 */
export interface SliderChannelMemory {
  h: number;
  sv: number;
  sl: number;
  /** Native value last written for `nativeChannel`, or null when derived from RGB. */
  native: number | null;
  nativeChannel: VuColorSliderChannel | null;
}

export function createSliderMemory(): SliderChannelMemory {
  return { h: 0, sv: 0, sl: 0, native: null, nativeChannel: null };
}

/**
 * Hue written explicitly in an `hsl()` / `hsla()` string (e.g. `hsl(200 0% 100%)`), or null.
 * Lets hosts such as `vu-color-picker` hand the slider an exact hue even when the color is achromatic.
 */
export function explicitHueFromCss(value: string): number | null {
  const m = /^\s*hsla?\(\s*([-+]?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?)(deg|grad|rad|turn)?[\s,]/i.exec(
    value,
  );
  if (!m) return null;
  const n = Number(m[1]);
  if (!Number.isFinite(n)) return null;
  const unit = (m[2] ?? "deg").toLowerCase();
  const deg =
    unit === "grad"
      ? n * 0.9
      : unit === "rad"
        ? (n * 180) / Math.PI
        : unit === "turn"
          ? n * 360
          : n;
  if (deg === 360) return 360;
  return ((deg % 360) + 360) % 360;
}

/** Re-derives memory from an externally supplied color; keeps hue / saturation where RGB is achromatic. */
export function nextSliderMemory(
  parsed: ParsedColor,
  prior: SliderChannelMemory,
  keepHue = false,
  explicitHue: number | null = null,
): SliderChannelMemory {
  const hsv = rgbToHsv(parsed.rgb);
  const hsl = rgbToHsl(parsed.rgb);
  return {
    h: explicitHue ?? (keepHue || isGrayRgb(parsed.rgb) ? prior.h : hsv.h),
    sv: hsv.v === 0 ? prior.sv : hsv.s,
    sl: hsl.l === 0 || hsl.l === 100 ? prior.sl : hsl.s,
    native: null,
    nativeChannel: null,
  };
}

export function readSliderNative(
  parsed: ParsedColor,
  space: VuColorSliderColorSpace,
  ech: VuColorSliderChannel,
  mem: SliderChannelMemory,
): number {
  if (mem.native !== null && mem.nativeChannel === ech) return mem.native;
  const { rgb, alpha } = parsed;
  switch (ech) {
    case "hue":
      return mem.h;
    case "saturation":
      return space === "hsl" ? mem.sl : mem.sv;
    case "brightness":
      return rgbToHsv(rgb).v;
    case "lightness":
      return rgbToHsl(rgb).l;
    case "alpha":
      return alpha;
    case "red":
      return rgb.r;
    case "green":
      return rgb.g;
    case "blue":
      return rgb.b;
    default:
      return mem.h;
  }
}

/**
 * Writes `native` into `ech`. Hue / saturation come from `mem` (never re-derived
 * from the quantized RGB), so achromatic colors keep their hue and saturation.
 */
export function writeSliderNative(
  parsed: ParsedColor,
  space: VuColorSliderColorSpace,
  ech: VuColorSliderChannel,
  native: number,
  mem: SliderChannelMemory,
): { parsed: ParsedColor; memory: SliderChannelMemory } {
  const { rgb, alpha } = parsed;
  const hsv = rgbToHsv(rgb);
  const hsl = rgbToHsl(rgb);
  const n = native;
  const keep = (next: ParsedColor, patch: Partial<SliderChannelMemory>) => ({
    parsed: next,
    memory: {
      ...nextSliderMemory(next, mem, true),
      ...patch,
      native: n,
      nativeChannel: ech,
    },
  });
  switch (ech) {
    case "hue": {
      const nh = clamp(n, 0, 360);
      const next =
        space === "hsl"
          ? { rgb: hslToRgb(nh % 360, mem.sl, hsl.l), alpha }
          : { rgb: hsvToRgb(nh % 360, mem.sv, hsv.v), alpha };
      return keep(next, { h: nh, sv: mem.sv, sl: mem.sl });
    }
    case "saturation": {
      const ns = clamp(n, 0, 100);
      if (space === "hsl") {
        return keep({ rgb: hslToRgb(mem.h, ns, hsl.l), alpha }, { sl: ns });
      }
      return keep({ rgb: hsvToRgb(mem.h, ns, hsv.v), alpha }, { sv: ns });
    }
    case "brightness":
      return keep({ rgb: hsvToRgb(mem.h, mem.sv, clamp(n, 0, 100)), alpha }, { sv: mem.sv });
    case "lightness":
      return keep({ rgb: hslToRgb(mem.h, mem.sl, clamp(n, 0, 100)), alpha }, { sl: mem.sl });
    case "alpha":
      return keep({ rgb, alpha: clamp(n, 0, 1) }, { sv: mem.sv, sl: mem.sl });
    case "red":
    case "green":
    case "blue": {
      const v = Math.round(clamp(n, 0, 255));
      const next = {
        rgb: { ...rgb, [ech === "red" ? "r" : ech === "green" ? "g" : "b"]: v },
        alpha,
      };
      return {
        parsed: next,
        memory: { ...nextSliderMemory(next, mem), native: v, nativeChannel: ech },
      };
    }
    default:
      return { parsed, memory: mem };
  }
}

export function sliderNativeRange(ech: VuColorSliderChannel): [number, number] {
  switch (ech) {
    case "hue":
      return [0, 360];
    case "saturation":
    case "brightness":
    case "lightness":
      return [0, 100];
    case "alpha":
      return [0, 1];
    case "red":
    case "green":
    case "blue":
      return [0, 255];
    default:
      return [0, 360];
  }
}

export function sliderDefaultStep(ech: VuColorSliderChannel): number {
  switch (ech) {
    case "hue":
      return 1;
    case "alpha":
      return 0.01;
    case "red":
    case "green":
    case "blue":
      return 1;
    default:
      return 1;
  }
}

export function formatSliderParsed(parsed: ParsedColor): string {
  return rgbToCss(parsed.rgb, parsed.alpha);
}

export function sliderThumbColor(parsed: ParsedColor): string {
  const pct = Math.round(parsed.alpha * 100);
  return `color-mix(in srgb, ${rgbToCss(parsed.rgb, 1)} ${pct}%, transparent)`;
}

export function sliderToPercent(
  parsed: ParsedColor,
  space: VuColorSliderColorSpace,
  channelNorm: VuColorSliderChannel,
  mem: SliderChannelMemory,
): number {
  const ech = effectiveSliderChannel(space, channelNorm);
  const [lo, hi] = sliderNativeRange(ech);
  const v = readSliderNative(parsed, space, ech, mem);
  return clamp(((v - lo) / (hi - lo)) * 100, 0, 100);
}

export function sliderFromPercent(
  space: VuColorSliderColorSpace,
  channelNorm: VuColorSliderChannel,
  pct: number,
): number {
  const ech = effectiveSliderChannel(space, channelNorm);
  const [lo, hi] = sliderNativeRange(ech);
  return lo + (clamp(pct, 0, 100) / 100) * (hi - lo);
}

export function buildSliderColorObject(
  parsed: ParsedColor,
  space: VuColorSliderColorSpace,
  mem: SliderChannelMemory,
): VuColorSliderColor {
  /* Hue / saturation come from memory so achromatic colors report the remembered values. */
  const hsv = { ...rgbToHsv(parsed.rgb), h: mem.h, s: mem.sv };
  const hsl = { ...rgbToHsl(parsed.rgb), h: mem.h, s: mem.sl };
  return {
    colorSpace: space,
    hue: hsv.h,
    saturation: hsv.s,
    brightness: hsv.v,
    lightness: hsl.l,
    red: parsed.rgb.r,
    green: parsed.rgb.g,
    blue: parsed.rgb.b,
    hsv,
    hsl,
    alpha: parsed.alpha,
  };
}

export function quantizeSliderChannel(ech: VuColorSliderChannel, raw: number): number {
  if (ech === "hue") return Math.round(raw);
  if (ech === "alpha") return Math.round(raw * 100) / 100;
  return Math.round(raw);
}

export { normalizeSliderChannel };
