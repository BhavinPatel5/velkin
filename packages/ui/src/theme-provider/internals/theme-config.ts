import { resolveCssColor } from "../../internals/utils/color-conversion.js";
import { devWarn } from "../../internals/utils/dev-warn.js";
import { intentForegroundForRole } from "../../internals/utils/intent-foreground.js";
import type { ThemeModeConfig } from "./theme-core.js";

/** Hue of the shipped neutrals and accent family; used when no colour seed is given. */
export const DEFAULT_BRAND_HUE = 285.89;

/** How much the neutral greys lean toward the brand (or `neutral`) hue. */
export type VuThemeTint = "none" | "subtle";

/** Corner style: every radius step scales from one base, capsules stay capsules. */
export type VuThemeRadius = "sharp" | "default" | "round";

/** Spacing density: every space, control height and row height scales from one unit. */
export type VuThemeDensity = "compact" | "default" | "comfortable";

/** Motion level: `expressive` plays short signature moments, `calm` is quiet feedback only. */
export type VuThemeMotion = "calm" | "expressive";

/**
 * Theme config. Every input is bounded, so any combination keeps the library's look, sizing and
 * WCAG AA contrast; everything else (surfaces, lines, focus, text and label colours, elevation,
 * dark mode) derives from these.
 */
export interface VuThemeConfig {
  /**
   * Brand colour (any CSS colour). Its hue and chroma drive the accent, focus ring and accent
   * text; lightness is fitted to the band where white labels stay readable on the accent fill.
   */
  primary?: string;
  /** Colour whose hue tints the neutral greys. Defaults to the `primary` hue. */
  neutral?: string;
  /** Neutral tint strength. Default `"subtle"`; `"none"` gives pure greys. */
  tint?: VuThemeTint;
  /** Corner style. Default `"default"`. */
  radius?: VuThemeRadius;
  /** Spacing density. Default `"default"`. */
  density?: VuThemeDensity;
  /** Motion level. Default `"expressive"`; reduced-motion users never see the extra movement. */
  motion?: VuThemeMotion;
  /** Body font stack (`--vu-font-sans`). */
  fontSans?: string;
  /** Monospace font stack (`--vu-font-mono`). */
  fontMono?: string;
}

/** Base corner radius per style (`--vu-radius`). */
export const THEME_RADIUS: Record<VuThemeRadius, string> = {
  sharp: "0.25rem",
  default: "0.5rem",
  round: "0.75rem",
};

/** Base spacing unit per density (`--vu-spacing`). */
export const THEME_DENSITY: Record<VuThemeDensity, string> = {
  compact: "0.225rem",
  default: "0.25rem",
  comfortable: "0.275rem",
};

/** Tokens per motion level: the amount CSS multiplies movement by, and the pop curve. */
export const THEME_MOTION: Record<VuThemeMotion, Record<"motion-amount" | "ease-pop", string>> = {
  calm: { "motion-amount": "0", "ease-pop": "var(--vu-ease-out-cubic)" },
  /** About 7% overshoot, as a cubic-bezier so every supported browser accepts it. */
  expressive: { "motion-amount": "1", "ease-pop": "cubic-bezier(0.34, 1.45, 0.64, 1)" },
};

type ModePatch = Partial<ThemeModeConfig>;

type NeutralKey =
  | "background"
  | "foreground"
  | "surface"
  | "surfaceSecondary"
  | "surfaceTertiary"
  | "overlay"
  | "muted"
  | "default"
  | "segment"
  | "fieldBackground"
  | "controlBorder";

/**
 * The shipped neutral ramp: lightness per role, and chroma as a multiple of the subtle tint.
 * Seeded themes keep these lightnesses, so a brand colour never changes contrast or layering.
 */
type NeutralRamp = Record<NeutralKey, { l: number; tint: number }>;

const NEUTRAL_LIGHT: NeutralRamp = {
  background: { l: 0.9702, tint: 0.22 },
  surface: { l: 1, tint: 0 },
  surfaceSecondary: { l: 0.9524, tint: 0.22 },
  surfaceTertiary: { l: 0.9373, tint: 0.22 },
  overlay: { l: 1, tint: 0 },
  muted: { l: 0.498, tint: 2.34 },
  default: { l: 0.94, tint: 0.22 },
  segment: { l: 1, tint: 0 },
  fieldBackground: { l: 1, tint: 0 },
  controlBorder: { l: 0.625, tint: 1.24 },
  foreground: { l: 0.2103, tint: 1 },
};

const NEUTRAL_DARK: NeutralRamp = {
  background: { l: 0.12, tint: 0.85 },
  surface: { l: 0.2103, tint: 1 },
  surfaceSecondary: { l: 0.257, tint: 0.63 },
  surfaceTertiary: { l: 0.2721, tint: 0.41 },
  overlay: { l: 0.2103, tint: 1 },
  muted: { l: 0.705, tint: 2.54 },
  default: { l: 0.274, tint: 1.02 },
  segment: { l: 0.3964, tint: 1.69 },
  fieldBackground: { l: 0.2103, tint: 1 },
  controlBorder: { l: 0.54, tint: 1.24 },
  foreground: { l: 0.9911, tint: 0 },
};

/** Chroma of the subtle tint (the shipped neutrals). */
const SUBTLE_TINT_CHROMA = 0.0059;

/** Status hues (success, warning, danger); a brand accent closer than 40° reads as a status. */
const STATUS_HUES = { success: 151, warning: 72, danger: 26 } as const;
const MIN_STATUS_HUE_DELTA = 40;

/** Accent fill lightness band: white labels stay ≥ 3:1 on it in light and dark. */
const ACCENT_L = { min: 0.45, max: 0.6204 } as const;
/** Chroma cap so saturated seeds stay inside the displayable gamut and never glare. */
const ACCENT_MAX_CHROMA = 0.2;

/** Intent text on the page, surface and overlay: ≥ 4.5:1 on every neutral ramp for any hue. */
const ACCENT_TEXT = {
  light: { l: 0.5, maxChroma: 0.15 },
  dark: { l: 0.72, maxChroma: 0.15 },
} as const;

type Oklch = { l: number; c: number; h: number };

const OKLCH_RE = /^oklch\(\s*([\d.]+)(%?)\s+([\d.]+)\s+([\d.]+)(?:deg)?(?:\s*\/\s*[\d.%]+)?\s*\)$/i;

const toLinear = (v: number) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);

/** Any CSS colour → OKLCH (null when it cannot be resolved, e.g. a var() during SSR). */
function toOklch(color: string, host?: HTMLElement): Oklch | null {
  const trimmed = color.trim();
  const m = OKLCH_RE.exec(trimmed);
  if (m) {
    const raw = Number(m[1]);
    return { l: m[2] === "%" || raw > 1 ? raw / 100 : raw, c: Number(m[3]), h: Number(m[4]) };
  }
  const parsed = resolveCssColor(trimmed, host);
  if (!parsed) return null;
  const [r, g, b] = [parsed.rgb.r, parsed.rgb.g, parsed.rgb.b].map((v) => toLinear(v / 255)) as [
    number,
    number,
    number,
  ];
  const l = Math.cbrt(0.4122214708 * r + 0.5363288628 * g + 0.0514459929 * b);
  const mm = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const L = 0.2104542553 * l + 0.793617785 * mm - 0.0040720468 * s;
  const A = 1.9779984951 * l - 2.428592205 * mm + 0.4505937099 * s;
  const B = 0.0259040371 * l + 0.7827717662 * mm - 0.808675766 * s;
  const h = (Math.atan2(B, A) * 180) / Math.PI;
  return { l: L, c: Math.hypot(A, B), h: (h + 360) % 360 };
}

function round(value: number, precision = 4): number {
  const f = 10 ** precision;
  return Math.round(value * f) / f;
}

function oklch(l: number, c: number, h: number): string {
  if (c <= 0) return `oklch(${round(l)} 0 0)`;
  return `oklch(${round(l)} ${round(c)} ${round(h, 2)})`;
}

const clamp = (v: number, min: number, max: number) => Math.min(Math.max(v, min), max);

/** Hue (0–360) of any CSS colour; `DEFAULT_BRAND_HUE` when it cannot be resolved. */
export function extractBrandHue(colorCss: string, host?: HTMLElement): number {
  return toOklch(colorCss, host)?.h ?? DEFAULT_BRAND_HUE;
}

function pick<T extends string>(
  name: string,
  value: string | undefined,
  allowed: Record<T, unknown>,
): T | undefined {
  if (value === undefined) return undefined;
  if (value in allowed) return value as T;
  devWarn(
    "vu-theme-provider",
    `Ignored theme.${name} "${value}"; use ${Object.keys(allowed)
      .map((k) => `"${k}"`)
      .join(" | ")}.`,
  );
  return undefined;
}

/** Accent fill, label and text tokens for one mode from the brand colour. */
function accentPatch(primary: Oklch, mode: "light" | "dark"): ModePatch {
  const c = Math.min(primary.c, ACCENT_MAX_CHROMA);
  const text = ACCENT_TEXT[mode];
  return {
    accent: oklch(clamp(primary.l, ACCENT_L.min, ACCENT_L.max), c, primary.h),
    accentForeground: intentForegroundForRole("accent", mode),
    accentText: oklch(text.l, Math.min(c, text.maxChroma), primary.h),
    /* A dark brand fill can vanish on a dark page; its text twin never does. */
    focus: "var(--vu-color-accent-text)",
  };
}

/** Neutral tokens for one mode: shipped lightness, tinted toward `hue`. */
function neutralPatch(mode: "light" | "dark", hue: number, tint: VuThemeTint): ModePatch {
  const ramp = mode === "dark" ? NEUTRAL_DARK : NEUTRAL_LIGHT;
  const base = tint === "none" ? 0 : SUBTLE_TINT_CHROMA;
  const patch: ModePatch = {};
  for (const [key, step] of Object.entries(ramp) as [NeutralKey, { l: number; tint: number }][]) {
    patch[key] = oklch(step.l, base * step.tint, hue);
  }
  patch.fieldForeground = patch.foreground;
  patch.segmentForeground = mode === "dark" ? "var(--vu-color-foreground)" : patch.foreground;
  return patch;
}

/** Expand a `VuThemeConfig` into per-mode token patches plus the motion and font vars applied last. */
export function expandThemeConfig(
  config: VuThemeConfig = {},
  host?: HTMLElement,
): {
  tokens: { light: ModePatch; dark: ModePatch };
  vars: Record<string, string>;
} {
  const light: ModePatch = {};
  const dark: ModePatch = {};

  const radius = pick("radius", config.radius, THEME_RADIUS);
  if (radius) light.radius = dark.radius = THEME_RADIUS[radius];
  const density = pick("density", config.density, THEME_DENSITY);
  if (density) light.spacing = dark.spacing = THEME_DENSITY[density];

  const primary = config.primary?.trim() ? toOklch(config.primary, host) : null;
  if (config.primary?.trim() && !primary) {
    devWarn("vu-theme-provider", `Ignored theme.primary "${config.primary}" (not a colour).`);
  }
  if (primary) {
    for (const [status, hue] of Object.entries(STATUS_HUES)) {
      const d = Math.abs(((primary.h - hue + 540) % 360) - 180);
      if (primary.c > 0.04 && d < MIN_STATUS_HUE_DELTA) {
        devWarn(
          "vu-theme-provider",
          `theme.primary is ${Math.round(d)}° from the ${status} hue, so accents can read as ${status}; keep ≥ ${MIN_STATUS_HUE_DELTA}°.`,
        );
      }
    }
    Object.assign(light, accentPatch(primary, "light"));
    Object.assign(dark, accentPatch(primary, "dark"));
  }

  const tint = pick("tint", config.tint, { none: 1, subtle: 1 });
  const neutral = config.neutral?.trim() ? toOklch(config.neutral, host) : null;
  if (primary || neutral || tint) {
    const hue = neutral?.h ?? primary?.h ?? DEFAULT_BRAND_HUE;
    Object.assign(light, neutralPatch("light", hue, tint ?? "subtle"));
    Object.assign(dark, neutralPatch("dark", hue, tint ?? "subtle"));
  }

  const vars: Record<string, string> = {};
  const motion = pick("motion", config.motion, THEME_MOTION);
  if (motion) Object.assign(vars, THEME_MOTION[motion]);
  if (config.fontSans?.trim()) vars["font-sans"] = config.fontSans;
  if (config.fontMono?.trim()) vars["font-mono"] = config.fontMono;

  return { tokens: { light, dark }, vars };
}
