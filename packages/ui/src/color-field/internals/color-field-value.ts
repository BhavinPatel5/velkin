/** Parsing, formatting and channel maths for `<vu-color-field>`, on top of the shared color utilities. */
import {
  clamp,
  hslaToCss,
  hslToCss,
  hslToRgb,
  parseCssColor,
  resolveCssColor,
  rgbToCss,
  rgbToHexA,
  rgbToHsl,
  type HSL,
  type RGB,
} from "../../internals/utils/color-conversion.js";
import type { VuColorFieldChannel, VuColorFieldFormat } from "../color-field.types.js";

export type FieldColor = { rgb: RGB; hsl: HSL; alpha: number };
export type EditableChannel = Exclude<VuColorFieldChannel, "">;

type ChannelSpec = { max: number; unit: "°" | "%" | "" };

export const CHANNELS: Record<EditableChannel, ChannelSpec> = {
  hue: { max: 360, unit: "°" },
  saturation: { max: 100, unit: "%" },
  lightness: { max: 100, unit: "%" },
  red: { max: 255, unit: "" },
  green: { max: 255, unit: "" },
  blue: { max: 255, unit: "" },
  alpha: { max: 100, unit: "%" },
};

const HSL_KEY = { hue: "h", saturation: "s", lightness: "l" } as const;
const RGB_KEY = { red: "r", green: "g", blue: "b" } as const;

/** Greys have no hue, black and white no saturation: keep the last ones so a round trip is lossless. */
function hslKeeping(rgb: RGB, previous: HSL | undefined): HSL {
  const hsl = rgbToHsl(rgb);
  if (!previous) return hsl;
  const edge = hsl.l <= 0 || hsl.l >= 100;
  return {
    h: edge || hsl.s === 0 ? previous.h : hsl.h,
    s: edge ? previous.s : hsl.s,
    l: hsl.l,
  };
}

/** Any CSS color, plus hex without `#` (as copied from design tools). `null` when it is not one. */
export function parseFieldColor(
  text: string,
  probeRoot?: ParentNode | null,
  previous?: HSL,
): FieldColor | null {
  const raw = text.trim();
  if (!raw) return null;
  const css = /^(?:[\da-f]{3,4}|[\da-f]{6}|[\da-f]{8})$/i.test(raw) ? `#${raw}` : raw;
  if (css.toLowerCase() === "transparent") {
    return { rgb: { r: 0, g: 0, b: 0 }, hsl: { h: 0, s: 0, l: 0 }, alpha: 0 };
  }
  let parsed = parseCssColor(css);
  /* The probe below assigns a background: only text that is a color may reach it, never `url()`. */
  if (!parsed && typeof CSS !== "undefined" && CSS.supports?.("color", css)) {
    parsed = resolveCssColor(css, probeRoot);
  }
  if (!parsed) return null;
  return { rgb: parsed.rgb, hsl: hslKeeping(parsed.rgb, previous), alpha: parsed.alpha };
}

export function formatFieldColor(color: FieldColor | null, format: VuColorFieldFormat): string {
  if (!color) return "";
  if (format === "rgb") return rgbToCss(color.rgb, color.alpha);
  if (format === "hsl") {
    return color.alpha < 1 ? hslaToCss(color.hsl, color.alpha) : hslToCss(color.hsl);
  }
  return rgbToHexA(color.rgb, color.alpha);
}

/** Whole number shown for `channel`. */
export function readChannel(color: FieldColor, channel: EditableChannel): number {
  if (channel === "alpha") return Math.round(color.alpha * 100);
  if (channel in HSL_KEY) return Math.round(color.hsl[HSL_KEY[channel as keyof typeof HSL_KEY]]);
  return Math.round(color.rgb[RGB_KEY[channel as keyof typeof RGB_KEY]]);
}

/** `color` with one channel replaced; out-of-range numbers are clamped. */
export function writeChannel(
  color: FieldColor | null,
  channel: EditableChannel,
  next: number,
): FieldColor {
  const n = clamp(Math.round(next), 0, CHANNELS[channel].max);
  if (channel in HSL_KEY) {
    /* An empty field starts from pure red, so the first hue or lightness is visible. */
    const base = color ?? { hsl: { h: 0, s: 100, l: 50 }, alpha: 1 };
    const hsl = { ...base.hsl, [HSL_KEY[channel as keyof typeof HSL_KEY]]: n };
    return { rgb: hslToRgb(hsl.h, hsl.s, hsl.l), hsl, alpha: base.alpha };
  }
  const base = color ?? { rgb: { r: 0, g: 0, b: 0 }, hsl: { h: 0, s: 0, l: 0 }, alpha: 1 };
  if (channel === "alpha") return { ...base, alpha: n / 100 };
  const rgb = { ...base.rgb, [RGB_KEY[channel as keyof typeof RGB_KEY]]: n };
  return { rgb, hsl: hslKeeping(rgb, base.hsl), alpha: base.alpha };
}

/** Typed channel text (`50`, `50%`, `210°`) as a number, or `null`. */
export function parseChannelText(text: string): number | null {
  const match = /^([+-]?\d+(?:\.\d+)?)\s*[%°]?$/.exec(text.trim());
  return match ? Number(match[1]) : null;
}
