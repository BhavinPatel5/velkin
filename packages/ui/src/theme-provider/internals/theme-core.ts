import { canUseDocument, isClient } from "../../internals/utils/env.js";
import { devWarn } from "../../internals/utils/dev-warn.js";
import { intentForegroundForRole } from "../../internals/utils/intent-foreground.js";
import { expandThemeConfig, THEME_MOTION, type VuThemeConfig } from "./theme-config.js";

export type {
  VuThemeConfig,
  VuThemeDensity,
  VuThemeMotion,
  VuThemeRadius,
  VuThemeTint,
} from "./theme-config.js";
export {
  DEFAULT_BRAND_HUE,
  THEME_DENSITY,
  THEME_MOTION,
  THEME_RADIUS,
  expandThemeConfig,
  extractBrandHue,
} from "./theme-config.js";

/** Theme tokens (`--vu-*`), merge helpers, static CSS (SSR-safe); use `<vu-theme-provider>` in the browser. */
export const VU_CSS_VAR_PREFIX = "vu" as const;

/** Resolved light + dark token sheets plus the font vars applied last (both modes). */
export interface ThemeConfig {
  light: ThemeModeConfig;
  dark: ThemeModeConfig;
  vars?: Record<string, string>;
}

/** Stored or UI preference: fixed mode or follow OS (`system`). */
export type ThemePreference = "light" | "dark" | "system";

/** One mode: primitives, semantic colors, and layout tokens (`LAYOUT_DEFAULT` fills gaps in defaults). */
export interface ThemeModeConfig {
  primitives: {
    white: string;
    black: string;
    snow: string;
    eclipse: string;
  };
  spacing: string;
  borderWidth: string;
  cursorInteractive: string;
  cursorDisabled: string;
  radius: string;
  tooltipDelay: string;
  tooltipCloseDelay: string;
  background: string;
  foreground: string;
  surface: string;
  surfaceForeground: string;
  surfaceSecondary: string;
  surfaceSecondaryForeground: string;
  surfaceTertiary: string;
  surfaceTertiaryForeground: string;
  overlay: string;
  overlayForeground: string;
  muted: string;
  scrollbar: string;
  default: string;
  defaultForeground: string;
  accent: string;
  accentForeground: string;
  fieldBackground: string;
  fieldForeground: string;
  fieldPlaceholder: string;
  fieldBorder: string;
  /** Idle edge of interactive controls (≥ 3:1 vs background, field and surface). */
  controlBorder: string;
  success: string;
  successForeground: string;
  warning: string;
  warningForeground: string;
  danger: string;
  dangerForeground: string;
  /** Intent colours used as text / icons on background, surface and overlay (≥ 4.5:1). */
  defaultText: string;
  accentText: string;
  successText: string;
  warningText: string;
  dangerText: string;
  segment: string;
  segmentForeground: string;
  border: string;
  separator: string;
  focus: string;
  backdrop: string;
  surfaceShadow: string;
  overlayShadow: string;
  fieldShadow: string;
}

/** Default localStorage key for the persisted preference (namespaced so apps keep their own `theme`). */
export const THEME_KEY = "vu-theme-preference";

/** Pre-namespacing key; read once as a migration fallback, never written. */
export const LEGACY_THEME_KEY = "theme";

/** Shipped sans stack for `defaultTheme` (`--vu-font-sans`). */
export const DEFAULT_FONT_SANS =
  "ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif";

/** Shipped mono stack for `defaultTheme` (`--vu-font-mono`). */
export const DEFAULT_FONT_MONO =
  "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', monospace";

const PRIMITIVES_DEFAULT = {
  white: "oklch(100% 0 0)",
  black: "oklch(0% 0 0)",
  snow: "oklch(0.9911 0 0)",
  eclipse: "oklch(0.2103 0.0059 285.89)",
} as const;

/** Default layout-related token values merged into each mode. */
export const LAYOUT_DEFAULT = {
  spacing: "0.25rem",
  borderWidth: "1px",
  cursorInteractive: "pointer",
  cursorDisabled: "not-allowed",
  radius: "0.625rem",
  tooltipDelay: "600ms",
  tooltipCloseDelay: "500ms",
} as const;

const SCROLLBAR_DERIVED: Record<string, string> = {
  "scrollbar-thumb": "var(--vu-color-scrollbar)",
  "scrollbar-track": "transparent",
  "scrollbar-width": "thin",
  "scrollbar-color": "var(--vu-scrollbar-thumb) var(--vu-scrollbar-track)",
};

/** Per-mode derived tokens: soft intent variants plus the elevation palette. */
const VU_DERIVED_MODE_LIGHT: Record<string, string> = {
  /** Close contact shadow. */
  "shadow-ambient": "rgba(0, 0, 0, 0.06)",
  /** Cast shadow for lifted layers (overlays, menus, popovers). */
  "shadow-key": "rgba(0, 0, 0, 0.1)",
  /** Hairline edge that separates a layer from its backdrop; unused in light mode. */
  "shadow-rim": "transparent",
  "color-accent-soft": "color-mix(in oklab, var(--vu-color-accent) 15%, transparent)",
  "color-accent-soft-foreground":
    "color-mix(in oklab, var(--vu-color-accent) 70%, var(--vu-color-foreground) 30%)",
  "color-accent-soft-hover": "color-mix(in oklab, var(--vu-color-accent) 20%, transparent)",
  "color-danger-soft": "color-mix(in oklab, var(--vu-color-danger) 15%, transparent)",
  "color-danger-soft-foreground":
    "color-mix(in oklab, var(--vu-color-danger) 70%, var(--vu-color-foreground) 40%)",
  "color-danger-soft-hover": "color-mix(in oklab, var(--vu-color-danger) 20%, transparent)",
  "color-warning-soft": "color-mix(in oklab, var(--vu-color-warning) 15%, transparent)",
  "color-warning-soft-foreground":
    "color-mix(in oklab, var(--vu-color-warning) 80%, var(--vu-color-foreground) 76%)",
  "color-warning-soft-hover": "color-mix(in oklab, var(--vu-color-warning) 20%, transparent)",
  "color-success-soft": "color-mix(in oklab, var(--vu-color-success) 15%, transparent)",
  "color-success-soft-foreground":
    "color-mix(in oklab, var(--vu-color-success) 80%, var(--vu-color-foreground) 73%)",
  "color-success-soft-hover": "color-mix(in oklab, var(--vu-color-success) 20%, transparent)",
  "color-default-soft": "color-mix(in oklab, var(--vu-color-default) 50%, transparent)",
  /**
   * Chart series colours (categorical, fixed order: assign slot 1, 2, 3… never cycled). Validated
   * for colour-blind separation on the light surface; slots 2–5 sit under 3:1, so charts always
   * ship a legend and a data table view. See docs/design/charts-plan.md.
   */
  "chart-1": "#257de0",
  "chart-2": "#f47230",
  "chart-3": "#00b894",
  "chart-4": "#f2a600",
  "chart-5": "#ee7fac",
  "chart-6": "#008a17",
  "chart-7": "#6a4ce2",
  "chart-8": "#ec4647",
  /**
   * Sequential ramp (one hue, low → high magnitude) for heatmaps and ordinal stages (funnels).
   * Step 1 sits near the surface; on light that is the palest blue.
   */
  "chart-seq-1": "#cce3fd",
  "chart-seq-2": "#9dc8f7",
  "chart-seq-3": "#6aabf1",
  "chart-seq-4": "#338ced",
  "chart-seq-5": "#2370cd",
  "chart-seq-6": "#1757ac",
  "chart-seq-7": "#0e3d7e",
};

/** Dark elevation reads through deeper black casts plus a faint light rim — never a white glow. */
const VU_DERIVED_MODE_DARK: Record<string, string> = {
  "shadow-ambient": "rgba(0, 0, 0, 0.45)",
  "shadow-key": "rgba(0, 0, 0, 0.6)",
  "shadow-rim": "rgba(255, 255, 255, 0.06)",
  "color-accent-soft": "color-mix(in oklab, var(--vu-color-accent) 12%, transparent)",
  "color-accent-soft-foreground":
    "color-mix(in oklab, var(--vu-color-accent-text) 90%, var(--vu-color-foreground) 10%)",
  "color-accent-soft-hover": "color-mix(in oklab, var(--vu-color-accent) 16%, transparent)",
  "color-danger-soft": "color-mix(in oklab, var(--vu-color-danger) 15%, transparent)",
  "color-danger-soft-foreground":
    "color-mix(in oklab, var(--vu-color-danger) 80%, var(--vu-color-foreground) 42%)",
  "color-danger-soft-hover": "color-mix(in oklab, var(--vu-color-danger) 20%, transparent)",
  "color-warning-soft": "color-mix(in oklab, var(--vu-color-warning) 12%, transparent)",
  "color-warning-soft-foreground":
    "color-mix(in oklab, var(--vu-color-warning) 80%, var(--vu-color-foreground) 30%)",
  "color-warning-soft-hover": "color-mix(in oklab, var(--vu-color-warning) 16%, transparent)",
  "color-success-soft": "color-mix(in oklab, var(--vu-color-success) 12%, transparent)",
  "color-success-soft-foreground":
    "color-mix(in oklab, var(--vu-color-success) 80%, var(--vu-color-foreground) 30%)",
  "color-success-soft-hover": "color-mix(in oklab, var(--vu-color-success) 16%, transparent)",
  "color-default-soft": "color-mix(in oklab, var(--vu-color-default) 50%, transparent)",
  /** Chart series colours, the same eight hues stepped for dark surfaces (all ≥ 3:1). */
  "chart-1": "#338ced",
  "chart-2": "#e76624",
  "chart-3": "#00a888",
  "chart-4": "#d28e05",
  "chart-5": "#e24d8b",
  "chart-6": "#0aac23",
  "chart-7": "#9887ef",
  "chart-8": "#eb6263",
  /** Sequential ramp, reversed for dark surfaces so low values still recede into the surface. */
  "chart-seq-1": "#0e3d7e",
  "chart-seq-2": "#1757ac",
  "chart-seq-3": "#2370cd",
  "chart-seq-4": "#338ced",
  "chart-seq-5": "#6aabf1",
  "chart-seq-6": "#9dc8f7",
  "chart-seq-7": "#cce3fd",
};

const VU_DERIVED: Record<string, string> = {
  "color-hover-tint": "color-mix(in oklab, currentColor 5%, transparent)",
  "color-active-tint": "color-mix(in oklab, currentColor 8%, transparent)",
  /** Neutral solid fill: one step stronger than surface-secondary so solid vs soft stays distinct. */
  "color-default-strong":
    "color-mix(in oklab, var(--vu-color-default) 88%, var(--vu-color-default-foreground) 12%)",
  "color-default-strong-hover":
    "color-mix(in oklab, var(--vu-color-default) 82%, var(--vu-color-default-foreground) 18%)",
  "color-surface-hover":
    "color-mix(in oklab, var(--vu-color-surface) 92%, var(--vu-color-surface-foreground) 8%)",

  "color-surface-active":
    "color-mix(in oklab, var(--vu-color-surface) 84%, var(--vu-color-surface-foreground) 16%)",
  "color-field-hover":
    "color-mix(in oklab, var(--vu-color-field) 96%, var(--vu-color-field-foreground) 4%)",

  "color-field-active":
    "color-mix(in oklab, var(--vu-color-field) 86%, var(--vu-color-field-foreground) 14%)",
  "color-background-secondary":
    "color-mix(in oklab, var(--vu-color-background) 96%, var(--vu-color-foreground) 4%)",
  "color-background-tertiary":
    "color-mix(in oklab, var(--vu-color-background) 92%, var(--vu-color-foreground) 8%)",
  "color-accent-hover":
    "color-mix(in oklab, var(--vu-color-accent) 90%, var(--vu-color-accent-foreground) 10%)",
  "color-success-hover":
    "color-mix(in oklab, var(--vu-color-success) 90%, var(--vu-color-success-foreground) 10%)",
  /** Hover edge: idle control border pushed toward the field text (darker in light, lighter in dark). */
  "color-field-border-hover":
    "color-mix(in oklab, var(--vu-color-field-border) 75%, var(--vu-color-field-foreground) 25%)",
  "color-field-border-focus":
    "color-mix(in oklab, var(--vu-color-field-border) 60%, var(--vu-color-field-foreground) 40%)",
  /** Hairline edge for floating panels (menus, popovers, tooltips): tinted from the overlay text, so it follows light/dark. Controls keep the stronger `--vu-color-control-border`. */
  "color-overlay-edge": "color-mix(in oklab, var(--vu-color-overlay-foreground) 13%, transparent)",
  /** Translucent neutral fills (fill scale): work on any backdrop, light or dark. */
  "color-fill": "color-mix(in oklab, var(--vu-color-foreground) 12%, transparent)",
  "color-fill-secondary": "color-mix(in oklab, var(--vu-color-foreground) 8%, transparent)",
  /** Chart chrome: hairline grid lines and the (slightly stronger) axis baseline. */
  "chart-grid": "color-mix(in oklab, var(--vu-color-foreground) 10%, transparent)",
  "chart-axis": "color-mix(in oklab, var(--vu-color-foreground) 26%, transparent)",
  "color-overlay-hover":
    "color-mix(in oklab, var(--vu-color-overlay) 92%, var(--vu-color-overlay-foreground) 8%)",
  "color-border-secondary":
    "color-mix(in oklab, var(--vu-color-surface) 78%, var(--vu-color-surface-foreground) 22%)",
  "color-border-tertiary":
    "color-mix(in oklab, var(--vu-color-surface) 66%, var(--vu-color-surface-foreground) 34%)",
  "radius-xs": "calc(var(--vu-radius) * 0.25)",
  "radius-sm": "calc(var(--vu-radius) * 0.5)",
  "radius-md": "calc(var(--vu-radius) * 1)",
  "radius-lg": "calc(var(--vu-radius) * 1.25)",
  "radius-xl": "calc(var(--vu-radius) * 1.5)",
  "radius-2xl": "calc(var(--vu-radius) * 2)",
  "radius-full": "9999px",
  "radius-surface": "var(--vu-radius-xl)",
  "radius-overlay": "var(--vu-radius-xl)",
  /** Menus, pop-up lists and popovers (menus ≈ 10px, tighter than sheets and dialogs). */
  "radius-menu": "calc(var(--vu-radius) * 1)",
  "control-radius-sm": "var(--vu-radius-md)",
  "control-radius-md": "calc(var(--vu-radius) * 1.2)",
  "control-radius-lg": "calc(var(--vu-radius) * 1.5)",
  /** Capsule (buttons, segmented tracks, toggles, chips). */
  "control-radius-full": "var(--vu-radius-full)",
  "ease-out-cubic": "cubic-bezier(0.215, 0.61, 0.355, 1)",
  "ease-out-fluid": "cubic-bezier(0.32, 0.72, 0, 1)",
  "ease-in-out-cubic": "cubic-bezier(0.645, 0.045, 0.355, 1)",
  /** Exits that leave the screen (accelerate out). */
  "ease-in-cubic": "cubic-bezier(0.55, 0.055, 0.675, 0.19)",
  "ease-linear": "linear",
  /** Activity-indicator stepping: the eight-spoke spinner advances one spoke per step. */
  "ease-ticks": "steps(8, end)",
  /** Under-damped spring (ζ≈0.78) as CSS linear(): only for motion that carried momentum (flicks, throws, drags). */
  "ease-spring":
    "linear(0, 0.0261, 0.0917, 0.1812, 0.2826, 0.3872, 0.4887, 0.5833, 0.6685, 0.743, 0.8065, 0.8595, 0.9027, 0.9369, 0.9635, 0.9834, 0.9979, 1.0079, 1.0143, 1.018, 1.0197, 1.0198, 1.019, 1.0175, 1.0156, 1.0135, 1.0114, 1.0094, 1.0076, 1.006, 1.0046, 1.0034, 1.0024, 1.0017, 1.001, 1.0006, 1.0002, 1, 0.9998, 0.9997, 1)",
  /** Fast start, long settle: moments that answer a press. */
  "ease-snap": "cubic-bezier(0.16, 1, 0.3, 1)",
  /** `motion-amount` (0 or 1) and `ease-pop`, switched by `theme.motion`. */
  ...THEME_MOTION.expressive,
  /** Length of one signature moment, and the delay between neighbours in a wave. */
  "duration-moment": "420ms",
  "duration-step": "60ms",
  /** Interaction timing — see docs/design/interaction-rules.md. */
  "duration-press": "100ms",
  "duration-enter": "280ms",
  /** Pointer-down feedback scale (buttons, rows, chips). */
  "press-scale": "0.97",
  "tracking-title": "-0.021em",
  "tracking-body": "-0.011em",

  /** Typography & motion (Lit components). */
  "font-sans": DEFAULT_FONT_SANS,
  "font-mono": DEFAULT_FONT_MONO,
  "font-size-2xs": "0.6875rem",
  "font-size-xs": "0.75rem",
  "font-size-sm": "0.875rem",
  "font-size-md": "1rem",
  "font-size-lg": "1.125rem",
  "font-size-xl": "1.25rem",
  "font-size-2xl": "1.5rem",
  "font-size-3xl": "2rem",
  "font-weight-normal": "400",
  "font-weight-medium": "500",
  "font-weight-semibold": "600",
  "font-weight-bold": "700",
  "letter-spacing-tight": "-0.025em",
  "letter-spacing-fine": "0.02em",
  "letter-spacing-normal": "0em",
  "letter-spacing-wide": "0.025em",
  "line-height-tight": "1.25",
  "line-height-snug": "1.375",
  "line-height-normal": "1.5",
  "line-height-none": "1",
  /** Length line-heights paired with the matching `--vu-font-size-*` step. */
  "line-height-2xs": "0.875rem",
  "line-height-xs": "1rem",
  "line-height-sm": "1.25rem",
  "line-height-md": "1.5rem",
  "line-height-lg": "1.625rem",
  "line-height-xl": "1.75rem",
  "line-height-2xl": "2rem",
  "line-height-3xl": "2.5rem",
  /** Type roles — `font` shorthand values (`font: var(--vu-text-body-sm)`). */
  "text-caption":
    "var(--vu-font-weight-medium) var(--vu-font-size-2xs)/var(--vu-line-height-2xs) var(--vu-font-sans)",
  "text-label-sm":
    "var(--vu-font-weight-medium) var(--vu-font-size-xs)/var(--vu-line-height-xs) var(--vu-font-sans)",
  "text-body-sm":
    "var(--vu-font-weight-normal) var(--vu-font-size-sm)/var(--vu-line-height-sm) var(--vu-font-sans)",
  "text-label-md":
    "var(--vu-font-weight-medium) var(--vu-font-size-sm)/var(--vu-line-height-sm) var(--vu-font-sans)",
  "text-body-md":
    "var(--vu-font-weight-normal) var(--vu-font-size-md)/var(--vu-line-height-md) var(--vu-font-sans)",
  "text-title-sm":
    "var(--vu-font-weight-semibold) var(--vu-font-size-md)/var(--vu-line-height-md) var(--vu-font-sans)",
  "text-title-md":
    "var(--vu-font-weight-semibold) var(--vu-font-size-lg)/var(--vu-line-height-lg) var(--vu-font-sans)",
  "text-title-lg":
    "var(--vu-font-weight-semibold) var(--vu-font-size-xl)/var(--vu-line-height-xl) var(--vu-font-sans)",
  "text-title-xl":
    "var(--vu-font-weight-semibold) var(--vu-font-size-2xl)/var(--vu-line-height-2xl) var(--vu-font-sans)",
  "text-display":
    "var(--vu-font-weight-semibold) var(--vu-font-size-3xl)/var(--vu-line-height-3xl) var(--vu-font-sans)",
  "duration-instant": "0ms",
  "duration-fast": "120ms",
  "duration-normal": "200ms",
  "duration-slow": "300ms",
  "duration-spin": "1s",
  /** Idle loader period (skeleton pulse / shimmer, indeterminate progress). */
  "duration-pulse": "1.8s",
  /** Exits run faster than enters. */
  "duration-exit": "var(--vu-duration-fast)",
  /** Ring flush with the control edge (no gap): use as box-shadow, or outline with offset 0. */
  "focus-ring": "0 0 0 3px var(--vu-color-focus)",
  /** Inner ring for parts inside `overflow: hidden/auto` containers (outer ring would clip). */
  "focus-ring-inset": "inset 0 0 0 3px var(--vu-color-focus)",
  /**
   * Elevation scale from the per-mode ambient / key / rim palette. Every level is a
   * composable shadow list (level 0 is a transparent zero shadow, never `none`).
   * 1 resting raised · 2 hover / raised card · 3 dropdown / popover · 4 dialog / drawer · 5 drag.
   */
  "shadow-0": "0 0 0 0 transparent",
  "shadow-1": "0 1px 2px 0 var(--vu-shadow-ambient), 0 0 0 1px var(--vu-shadow-rim)",
  "shadow-2":
    "0 1px 2px 0 var(--vu-shadow-ambient), 0 2px 6px -1px var(--vu-shadow-key), 0 0 0 1px var(--vu-shadow-rim)",
  "shadow-3":
    "0 4px 12px -6px var(--vu-shadow-ambient), 0 12px 30px -12px var(--vu-shadow-key), 0 0 0 1px var(--vu-shadow-rim)",
  "shadow-4":
    "0 8px 16px -8px var(--vu-shadow-ambient), 0 24px 48px -12px var(--vu-shadow-key), 0 0 0 1px var(--vu-shadow-rim)",
  "shadow-5":
    "0 12px 24px -8px var(--vu-shadow-ambient), 0 32px 64px -16px var(--vu-shadow-key), 0 0 0 1px var(--vu-shadow-rim)",
  "shadow-raised": "var(--vu-shadow-1)",
  "shadow-modal": "var(--vu-shadow-4)",
  "shadow-drag": "var(--vu-shadow-5)",
  /** Bottom-edge cast for stuck bars. */
  "shadow-sticky": "0 1px 2px -1px var(--vu-shadow-ambient), 0 4px 8px -4px var(--vu-shadow-key)",
  /** Pressed / selected recess. */
  "shadow-inset-pressed": "inset 0 1px 3px 0 var(--vu-shadow-key)",
  "opacity-disabled-control": "0.6",
  "opacity-faint": "0.25",
  "opacity-muted": "0.45",
  "opacity-subtle": "0.75",
  "opacity-strong": "0.85",
  "opacity-drag-source": "0.4",
  "z-base": "0",
  "z-raised": "1",
  "z-sticky": "10",
  /** App bars, navbars, in-component floating chrome. */
  "z-chrome": "20",
  "z-popover": "200",
  "z-overlay": "500",
  "z-modal": "var(--vu-z-overlay)",
  "z-toast": "550",
  "z-tooltip": "600",
  /** Tutorial / top layer. */
  "z-max": "2147483000",
  /**
   * Size contracts — one height per size (32/40/48, 24/28/32, … at 4px spacing).
   * Heights are authoritative: shells use `block-size`, never padding, to reach them.
   */
  "control-height-sm": "calc(var(--vu-spacing) * 7)",
  "control-height-md": "calc(var(--vu-spacing) * 8.5)",
  "control-height-lg": "calc(var(--vu-spacing) * 11)",
  /** Chips, tags, compact toggles. */
  "control-height-compact-sm": "calc(var(--vu-spacing) * 6)",
  "control-height-compact-md": "calc(var(--vu-spacing) * 7)",
  "control-height-compact-lg": "calc(var(--vu-spacing) * 8)",
  /** List / menu / tree / table / iterator rows. */
  "row-height-sm": "calc(var(--vu-spacing) * 7)",
  "row-height-md": "calc(var(--vu-spacing) * 9)",
  "row-height-lg": "calc(var(--vu-spacing) * 11)",
  /** Chrome shells (navbar, menubar, appbar, adaptive-bar); condensed = one step down. */
  "chrome-height-sm": "calc(var(--vu-spacing) * 12)",
  "chrome-height-md": "calc(var(--vu-spacing) * 13)", // 52px — toolbar height
  "chrome-height-lg": "calc(var(--vu-spacing) * 16)",
  /** Visual thumb diameter (slider, range, colour planes). */
  "thumb-size-sm": "calc(var(--vu-spacing) * 4)",
  "thumb-size-md": "calc(var(--vu-spacing) * 5)",
  "thumb-size-lg": "calc(var(--vu-spacing) * 6)",
  /** Spinner / progress ring diameter. */
  "indicator-size-sm": "calc(var(--vu-spacing) * 4)",
  "indicator-size-md": "calc(var(--vu-spacing) * 6)",
  "indicator-size-lg": "calc(var(--vu-spacing) * 8)",
  /** WCAG 2.5.8 minimum hit area — fixed px; use a pseudo-element hit box when the visual is smaller. */
  "target-min": "24px",
  /** Minimum touch hit region: 44px. */
  "min-touch-target": "max(calc(var(--vu-spacing) * 11), 44px)",
  /** Blur scale — use with `backdrop-filter` / `filter`; never borrow `--vu-space-*`. */
  "blur-none": "0",
  "blur-md": "12px",
  "blur-lg": "20px",
  /** Mix % for glass fills when `data-glass` is on (overridden per mode in `VU_GLASS_CSS`). */
  "glass-fill": "65%",
  /** Backdrop saturation multiplier — `1` when glass is off; raised under `[data-glass]`. */
  "glass-saturate": "1",
  /** Composed backdrop recipes — prefer these over raw `blur(...)` so saturate stays in sync. */
  "surface-backdrop-filter":
    "blur(var(--vu-surface-blur, var(--vu-blur-none))) saturate(var(--vu-glass-saturate))",
  "overlay-backdrop-filter":
    "blur(var(--vu-overlay-blur, var(--vu-blur-none))) saturate(var(--vu-glass-saturate))",
  /** Active surface/overlay glass switches — opaque when glass is off. */
  "surface-blur": "var(--vu-blur-none)",
  "overlay-blur": "var(--vu-blur-lg)",
  "surface-fill": "100%",
  "overlay-fill": "80%",
  /** Opt-in page atmosphere token (`--vu-background-gradient`); theme-provider does not paint it — apps set `background-image` themselves. */
  "background-gradient": "none",
  "border-primary": "var(--vu-border-width) solid var(--vu-color-border)",
  "border-light": "1px solid var(--vu-color-separator)",
  /** Double border width for spinners / strong outlines. */
  "border-width-emphasis": "calc(var(--vu-border-width) * 2)",
  "space-0": "0",
  "space-half": "calc(var(--vu-spacing) * 0.5)",
  "space-0-75": "calc(var(--vu-spacing) * 0.75)",
  "space-1": "calc(var(--vu-spacing) * 1)",
  "space-1-25": "calc(var(--vu-spacing) * 1.25)",
  "space-1-5": "calc(var(--vu-spacing) * 1.5)",
  "space-2": "calc(var(--vu-spacing) * 2)",
  "space-2-5": "calc(var(--vu-spacing) * 2.5)",
  "space-3-5": "calc(var(--vu-spacing) * 3.5)",
  "space-4-5": "calc(var(--vu-spacing) * 4.5)",
  "space-3": "calc(var(--vu-spacing) * 3)",
  "space-4": "calc(var(--vu-spacing) * 4)",
  "space-5": "calc(var(--vu-spacing) * 5)",
  "space-6": "calc(var(--vu-spacing) * 6)",
  "space-7": "calc(var(--vu-spacing) * 7)",
  "space-8": "calc(var(--vu-spacing) * 8)",
  "space-9": "calc(var(--vu-spacing) * 9)",
  "space-10": "calc(var(--vu-spacing) * 10)",
  "space-12": "calc(var(--vu-spacing) * 12)",
};

type IntentFillKeys = "default" | "accent" | "success" | "warning" | "danger";

/** Patch `*Foreground` using intent role rules (not max-contrast). */
function withIntentForegrounds<
  T extends Pick<ThemeModeConfig, IntentFillKeys | `${IntentFillKeys}Foreground`>,
>(mode: "light" | "dark", sheet: T): T {
  const keys: IntentFillKeys[] = ["default", "accent", "success", "warning", "danger"];
  const out = { ...sheet };
  for (const key of keys) {
    out[`${key}Foreground`] = intentForegroundForRole(key, mode);
  }
  return out;
}

/** Colour tokens shared by both modes (aliases and intent label slots patched per mode). */
const SHARED_COLORS = {
  surfaceForeground: "var(--vu-color-foreground)",
  surfaceSecondaryForeground: "var(--vu-color-foreground)",
  surfaceTertiaryForeground: "var(--vu-color-foreground)",
  overlayForeground: "var(--vu-color-foreground)",
  scrollbar: "color-mix(in oklch, var(--vu-color-foreground) 15%, transparent)",
  fieldPlaceholder: "var(--vu-color-muted)",
  defaultForeground: "",
  accentForeground: "",
  successForeground: "",
  warningForeground: "",
  dangerForeground: "",
  /* Aliases into the elevation scale (`--vu-shadow-0…5`). */
  surfaceShadow: "var(--vu-shadow-1)",
  overlayShadow: "var(--vu-shadow-3)",
  fieldShadow: "var(--vu-shadow-0)",
} as const;

/**
 * Default theme (system colours): grouped grey page with white content, system blue
 * accent, translucent separators, secondary/tertiary fills for tinted controls.
 * Light accent is web blue #0071E3 (4.6:1 with white labels); dark reuses it so labels
 * stay white, with the lighter #2997FF as accent *text* on black. Every pair is gated by
 * `npm run check:theme`.
 */
const DEFAULT_LIGHT: ThemeModeConfig = {
  primitives: { ...PRIMITIVES_DEFAULT },
  ...LAYOUT_DEFAULT,
  ...SHARED_COLORS,
  background: "oklch(0.9626 0.0066 286.27)", // #F2F2F7 grouped page
  foreground: "oklch(0.2316 0.0038 286.1)", // #1D1D1F
  surface: "oklch(1 0 0)",
  surfaceSecondary: "oklch(0.9626 0.0066 286.27)",
  surfaceTertiary: "oklch(0.9233 0.0067 286.27)", // #E5E5EA
  overlay: "oklch(1 0 0)",
  muted: "oklch(0.475 0.0077 286.13)", // #5C5C60, ≥ 4.5:1 also on grey fills
  default: "oklch(0.9355 0.0067 286.27)", // neutral fill
  accent: "oklch(0.5629 0.1933 256.16)", // #0071E3
  fieldBackground: "oklch(1 0 0)",
  fieldForeground: "oklch(0.2316 0.0038 286.1)",
  /* Hairline: the field reads by fill + edge tint; hover / focus tint it toward the field text. */
  fieldBorder: "color-mix(in oklab, var(--vu-color-field-foreground) 17%, transparent)",
  controlBorder: "oklch(0.6 0.0073 286.19)", // ≥ 3:1 vs the grey page, white field and surface
  success: "oklch(0.7303 0.1944 147.44)", // #34C759
  warning: "oklch(0.7824 0.1711 67.22)", // #FF9F0A
  danger: "oklch(0.5529 0.2255 27.27)", // #D70015 (white labels)
  defaultText: "oklch(0.4416 0.0074 286.19)",
  accentText: "oklch(0.522 0.1771 255.83)", // #0066CC
  successText: "oklch(0.511 0.1337 147.44)",
  warningText: "oklch(0.4991 0.1135 63.31)",
  dangerText: "oklch(0.5164 0.2098 25.96)",
  segment: "oklch(1 0 0)",
  segmentForeground: "oklch(0.2316 0.0038 286.1)",
  border: "rgba(60, 60, 67, 0.18)",
  separator: "rgba(60, 60, 67, 0.29)",
  focus: "color-mix(in oklab, var(--vu-color-accent-text) 80%, transparent)",
  backdrop: "rgba(0, 0, 0, 0.4)",
};

const DEFAULT_DARK: ThemeModeConfig = {
  primitives: { ...PRIMITIVES_DEFAULT },
  ...LAYOUT_DEFAULT,
  ...SHARED_COLORS,
  background: "oklch(0 0 0)", // true black base
  foreground: "oklch(0.9707 0.0027 286.35)", // #F5F5F7
  surface: "oklch(0.2273 0.0038 286.09)", // #1C1C1E
  surfaceSecondary: "oklch(0.2939 0.0036 286.18)", // #2C2C2E
  surfaceTertiary: "oklch(0.3492 0.0034 286.22)", // #3A3A3C
  overlay: "oklch(0.2939 0.0036 286.18)",
  muted: "oklch(0.785 0.0102 286.13)", // #B8B8BF, ≥ 4.5:1 also on grey fills
  default: "oklch(0.2939 0.0036 286.18)",
  accent: "oklch(0.5629 0.1933 256.16)", // #0071E3 (white labels)
  fieldBackground: "oklch(0.2939 0.0036 286.18)",
  fieldForeground: "oklch(0.9707 0.0027 286.35)",
  fieldBorder: "color-mix(in oklab, var(--vu-color-field-foreground) 20%, transparent)",
  controlBorder: "oklch(0.6 0.0073 286.19)",
  success: "oklch(0.7556 0.2082 146.98)", // #30D158
  warning: "oklch(0.7824 0.1711 67.22)", // #FF9F0A
  danger: "oklch(0.5529 0.2255 27.27)",
  defaultText: "oklch(0.8707 0.0055 286.29)",
  accentText: "oklch(0.669 0.1808 251.84)", // #2997FF
  successText: "oklch(0.7556 0.2082 146.98)",
  warningText: "oklch(0.8203 0.1524 73.25)",
  dangerText: "oklch(0.7073 0.1847 25.94)",
  segment: "oklch(0.5007 0.0047 286.23)", // #636366
  segmentForeground: "var(--vu-color-foreground)",
  border: "rgba(84, 84, 88, 0.45)",
  separator: "rgba(84, 84, 88, 0.65)",
  focus: "color-mix(in oklab, var(--vu-color-accent-text) 75%, transparent)",
  backdrop: "rgba(0, 0, 0, 0.55)",
};

/** Built-in light/dark theme. */
export const defaultTheme: ThemeConfig = {
  light: withIntentForegrounds("light", DEFAULT_LIGHT),
  dark: withIntentForegrounds("dark", DEFAULT_DARK),
};

/** Resolve a `VuThemeConfig` into full light + dark sheets: defaults ← derived tokens ← fonts. */
export function createTheme(config: VuThemeConfig = {}, host?: HTMLElement): ThemeConfig {
  const { tokens, vars } = expandThemeConfig(config, host);
  return {
    light: { ...defaultTheme.light, ...tokens.light },
    dark: { ...defaultTheme.dark, ...tokens.dark },
    vars,
  };
}

/** Host and window event name when theme mode or preference changes. */
export const VU_THEME_EVENT = "vu-theme" as const;

function asPreference(v: string | null): ThemePreference | null {
  return v === "light" || v === "dark" || v === "system" ? v : null;
}

/**
 * Read stored preference (`light` | `dark` | `system`) from `localStorage`.
 * With the default key, a valid value under the legacy `theme` key is honoured
 * as a one-time migration fallback; any other value there is ignored.
 */
export function getThemePreference(key: string = THEME_KEY): ThemePreference {
  try {
    if (typeof localStorage !== "undefined") {
      const own = localStorage.getItem(key || THEME_KEY);
      if (own !== null) return asPreference(own) ?? "system";
      if ((key || THEME_KEY) === THEME_KEY) {
        return asPreference(localStorage.getItem(LEGACY_THEME_KEY)) ?? "system";
      }
    }
  } catch {}
  return "system";
}

/** Resolve preference to `light` or `dark` (uses `prefers-color-scheme` when `system`). */
export function resolveActualTheme(pref: ThemePreference): "light" | "dark" {
  if (!isClient()) return "light";
  if (pref == null || pref === "system") {
    try {
      if (window.matchMedia) {
        return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
      }
    } catch {}
    return "light";
  }
  return pref;
}

/** Resolved mode from `<html data-theme>`, else system preference. */
export function getCurrentTheme(): "light" | "dark" {
  if (!canUseDocument()) return "light";
  const de = document.documentElement;
  const v = de.getAttribute("data-theme");
  if (v === "light" || v === "dark") return v;
  return isClient() && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

/** Subscribe to `vu-theme` and get an initial callback; returns unsubscribe. */
export function onThemeChange(cb: (mode: "light" | "dark", preference?: ThemePreference) => void) {
  if (!isClient()) return () => {};
  const handler = (e: Event) => {
    const { mode, preference } = (e as CustomEvent).detail || {};
    if (mode === "light" || mode === "dark") cb(mode, preference);
    else cb(getCurrentTheme(), undefined);
  };
  window.addEventListener(VU_THEME_EVENT, handler);
  queueMicrotask(() => cb(getCurrentTheme(), undefined));
  return () => {
    window.removeEventListener(VU_THEME_EVENT, handler);
  };
}

function camelToKebab(key: string): string {
  return key.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase();
}

/** Semantic color keys emitted as `--vu-color-*` (not bare `--vu-background`, etc.). */
const THEME_COLOR_KEYS = new Set([
  "background",
  "foreground",
  "surface",
  "surfaceForeground",
  "surfaceSecondary",
  "surfaceSecondaryForeground",
  "surfaceTertiary",
  "surfaceTertiaryForeground",
  "overlay",
  "overlayForeground",
  "muted",
  "scrollbar",
  "default",
  "defaultForeground",
  "accent",
  "accentForeground",
  "fieldBackground",
  "fieldForeground",
  "fieldPlaceholder",
  "fieldBorder",
  "controlBorder",
  "success",
  "successForeground",
  "warning",
  "warningForeground",
  "danger",
  "dangerForeground",
  "defaultText",
  "accentText",
  "successText",
  "warningText",
  "dangerText",
  "segment",
  "segmentForeground",
  "border",
  "separator",
  "focus",
  "backdrop",
]);

/** Maps authoring keys to canonical `--vu-*` consumer names. */
function themeTokenKey(key: string): string {
  switch (key) {
    case "surfaceShadow":
      return "shadow-surface";
    case "overlayShadow":
      return "shadow-overlay";
    case "fieldShadow":
      return "shadow-field";
    case "fieldBackground":
      return "color-field";
    default:
      if (THEME_COLOR_KEYS.has(key)) return `color-${camelToKebab(key)}`;
      return camelToKebab(key);
  }
}

function themeToCssVars(theme: Partial<ThemeModeConfig>): Record<string, string> {
  const out: Record<string, string> = {};
  const { primitives, ...rest } = theme;
  for (const [k, v] of Object.entries(primitives ?? {})) {
    out[camelToKebab(k)] = v;
  }
  for (const [k, v] of Object.entries(rest)) {
    if (typeof v === "string") out[themeTokenKey(k)] = v;
  }
  return out;
}

/** Flat map of `--vu-*` names to values for one mode. */
export function generateVarMap(
  theme: ThemeModeConfig,
  mode: "light" | "dark" = "light",
): Record<string, string> {
  const perMode = mode === "dark" ? VU_DERIVED_MODE_DARK : VU_DERIVED_MODE_LIGHT;
  return { ...themeToCssVars(theme), ...VU_DERIVED, ...SCROLLBAR_DERIVED, ...perMode };
}

/** Token map for one mode with the config's font vars applied last. */
export function resolveModeVars(
  config: ThemeConfig,
  mode: "light" | "dark",
): Record<string, string> {
  return { ...generateVarMap(config[mode], mode), ...config.vars };
}

const SAFE_VAR_KEY_RE = /^[a-zA-Z0-9_-]+$/;
const UNSAFE_VAR_VALUE_RE = /[{}<;]/;
/** Separators that cannot start a declaration: a trailing `;` and `data:` URL parameters. */
const HARMLESS_SEMICOLONS_RE = /url\(\s*["']?data:[\w.+/-]+(?:;[\w=.-]+)+,|[;\s]+$/gi;

/** Theme values may come from tenant data: blocks rule, tag and declaration breakouts. */
function isSafeVarValue(value: string): boolean {
  return !UNSAFE_VAR_VALUE_RE.test(value.replace(HARMLESS_SEMICOLONS_RE, ""));
}

/** `ease-spring` for browsers without `linear()`, which would drop the whole transition. */
const SPRING_FALLBACK = "cubic-bezier(0.34, 1.28, 0.64, 1)";

/** `selector { --vu-…: …; }`, plus a spring fallback rule when the map has the spring curve. */
export function buildVarCSS(vars: Record<string, string>, selector: string): string {
  const p = VU_CSS_VAR_PREFIX;
  const body = Object.entries(vars)
    .filter(([k, v]) => {
      const ok = SAFE_VAR_KEY_RE.test(k) && isSafeVarValue(String(v));
      if (!ok) devWarn("vu-theme-provider", `Ignored unsafe theme var "${k}".`);
      return ok;
    })
    .map(([k, v]) => `--${p}-${k}:${v};`)
    .join("");
  const rule = `${selector}{${body}}`;
  if (!vars["ease-spring"]?.startsWith("linear(")) return rule;
  return `${rule}@supports not (transition-timing-function:linear(0,1)){${selector}{--${p}-ease-spring:${SPRING_FALLBACK};}}`;
}

/** Keyframes for `--vu-animate-*` tokens. */
export const VU_THEME_KEYFRAMES_CSS = `
@keyframes vu-spin {
  to { transform: rotate(360deg); }
}
@keyframes vu-skeleton {
  100% { transform: translateX(200%); }
}
@keyframes vu-caret-blink {
  0%, 70%, 100% { opacity: 1; }
  20%, 50% { opacity: 0; }
}
`.trim();

/** App-wide glassmorphism when `data-glass` is set. */
export const VU_GLASS_CSS = `
[data-glass] {
  --vu-surface-blur: var(--vu-blur-md);
  --vu-overlay-blur: var(--vu-blur-md);
  --vu-glass-saturate: 1.4;
  --vu-surface-fill: var(--vu-glass-fill);
  --vu-overlay-fill: var(--vu-glass-fill);
  --vu-shadow-surface:
    0 1px 2px 0 var(--vu-shadow-ambient),
    0 4px 16px -4px var(--vu-shadow-key);
  --vu-shadow-overlay:
    0 12px 30px -12px var(--vu-shadow-key),
    0 4px 12px -6px var(--vu-shadow-ambient);
}

[data-glass]:not([data-theme="dark"]) {
  --vu-glass-fill: 72%;
  /* Soft highlight rim so frosted panels read as glass, not fog. */
  --vu-shadow-rim: color-mix(in oklab, #fff 55%, transparent);
}

[data-glass][data-theme="dark"] {
  /* Higher fill than classic 45% — keeps type crisp over busy backdrops. */
  --vu-glass-fill: 62%;
  --vu-shadow-rim: rgba(255, 255, 255, 0.1);
}

@media (prefers-reduced-transparency: reduce) {
  [data-glass] {
    --vu-surface-blur: var(--vu-blur-none);
    --vu-overlay-blur: var(--vu-blur-none);
    --vu-glass-saturate: 1;
    --vu-surface-fill: 100%;
    --vu-overlay-fill: 100%;
  }
}
`.trim();

/** Serialized stylesheet options (`includeKeyframes`, treated as true when unset). */
export type VuThemeStylesheetOptions = { includeKeyframes?: boolean };

/** Adds `scopeSelector` for per-root token sheets (theme islands). */
export type VuThemeScopedStylesheetOptions = VuThemeStylesheetOptions & { scopeSelector: string };

/** Default theme as a CSS string (`:root` + `html[data-theme="dark"]`). */
export function getDefaultThemeStylesheet(options?: VuThemeStylesheetOptions): string {
  return themeConfigToStylesheet(defaultTheme, options);
}

/** Serialize `ThemeConfig` to CSS: light on `:root`, dark on `html[data-theme="dark"]`. */
export function themeConfigToStylesheet(
  config: ThemeConfig,
  options?: VuThemeStylesheetOptions,
): string {
  const kf = options?.includeKeyframes !== false ? `${VU_THEME_KEYFRAMES_CSS}\n\n` : "";
  const glass = `${VU_GLASS_CSS}\n\n`;
  const light = buildVarCSS(resolveModeVars(config, "light"), ":root");
  const dark = buildVarCSS(resolveModeVars(config, "dark"), 'html[data-theme="dark"]');
  return `${kf}${glass}${light}\n\n${dark}`;
}

/** Scoped light + dark blocks for `scopeSelector` and `scopeSelector[data-theme="dark"]` (theme islands). */
export function themeConfigToScopedStylesheet(
  config: ThemeConfig,
  options: VuThemeScopedStylesheetOptions,
): string {
  const sel = options.scopeSelector.trim();
  const kf = options?.includeKeyframes !== false ? `${VU_THEME_KEYFRAMES_CSS}\n\n` : "";
  const glass = `${VU_GLASS_CSS}\n\n`;
  const light = buildVarCSS(resolveModeVars(config, "light"), sel);
  const darkSel = `${sel}[data-theme="dark"]`;
  const dark = buildVarCSS(resolveModeVars(config, "dark"), darkSel);
  return `${kf}${glass}${light}\n\n${dark}`;
}

/** Serialize one mode to a single selector block. */
export function themeModeToStylesheet(
  mode: ThemeModeConfig,
  selector: string,
  options?: VuThemeStylesheetOptions & { themeMode?: "light" | "dark" },
): string {
  const themeMode =
    options?.themeMode ?? (selector.includes('[data-theme="dark"]') ? "dark" : "light");
  const kf = options?.includeKeyframes ? `${VU_THEME_KEYFRAMES_CSS}\n\n` : "";
  return `${kf}${buildVarCSS(generateVarMap(mode, themeMode), selector)}`;
}
