import { css } from "lit";
import { controlSizeMetricsTokens } from "../internals/styles/control-size-metrics.css.js";
import { directionHost } from "../internals/styles/direction.css.js";
import { drawnMarkStyles } from "../internals/styles/drawn-mark.css.js";
import { digitStyles } from "../internals/styles/rolling-digits.css.js";
import {
  indeterminateBar,
  loaderTokens,
  progressRing,
  spinnerArc,
} from "../internals/styles/loader.css.js";

/** Layer that slides inside a clipped track to `--progress-pct`; shared with `vu-meter`. */
export const linearFill = css`
  .linear-fill {
    position: absolute;
    inset: 0;
    border-radius: var(--progress-radius);
    /* -100% → 0: the trailing edge (rounded) is the visible one; RTL slides the other way. */
    translate: calc(var(--vu-dir) * (var(--progress-pct, 0%) - 100%)) 0;
    transition: translate var(--vu-duration-normal) var(--vu-ease-out-cubic);
  }

  @media (prefers-reduced-motion: reduce) {
    .linear-fill {
      transition-duration: var(--vu-duration-instant);
    }
  }
`;

/*
 * Linear: bar / buffer are full-width layers that slide with `translate` (never `inline-size`),
 * driven by `--progress-pct` from the host. Indeterminate bar = the loader module's
 * translate-only slide. Ring: an SVG arc whose `stroke-dashoffset` (an animatable property)
 * eases between values; indeterminate ring = the shared spinner arc. Sizes and strokes come
 * from the shared indicator scale (`--vu-indicator-size-*`, `max(2px, size / 8)`).
 */
export const progressStyles = css`
  ${controlSizeMetricsTokens}
  ${directionHost}
  ${drawnMarkStyles}
  ${digitStyles}
  ${loaderTokens}

  :host {
    display: inline-block;
    box-sizing: border-box;
    inline-size: 100%;
    font-family: var(--vu-font-sans);
    -webkit-tap-highlight-color: transparent;

    /* 4 / 8 / 12px. */
    --progress-track-size: var(--vu-space-2);
    --progress-radius: var(--vu-radius-sm);
    --progress-track-bg: var(--vu-color-default);
    --progress-buffer-bg: color-mix(
      in oklab,
      var(--vu-color-foreground) 10%,
      var(--progress-track-bg)
    );
    --progress-fill-bg: var(--vu-color-accent);
    --progress-indeterminate-width: 40%;
    --progress-indeterminate-speed: var(--vu-duration-pulse);
    --progress-ring-size: var(--vu-csm-indicator-size);
    --progress-ring-stroke: max(
      var(--vu-border-width-emphasis),
      calc(var(--progress-ring-size) / 8)
    );

    --loader-color: var(--progress-fill-bg);
    --loader-track-color: var(--progress-track-bg);
    --loader-pulse-period: var(--progress-indeterminate-speed);
  }

  :host([variant="ring"]) {
    inline-size: auto;
  }

  /* The ring (and its indeterminate spinner arc) follows the documented ring knobs. */
  :host,
  :host([size]) {
    --loader-size: var(--progress-ring-size);
    --loader-stroke: var(--progress-ring-stroke);
  }

  :host([variant="ring"][block]) {
    display: flex;
    justify-content: center;
    inline-size: 100%;
  }

  :host([block]) {
    display: block;
    inline-size: 100%;
  }

  :host([showvalue]) {
    display: inline-flex;
    align-items: center;
    gap: var(--vu-space-2);
  }

  :host([showvalue][block]) {
    display: flex;
  }

  /* Room for "100%", so the bar keeps its length while the number grows. */
  [part="value"] {
    display: inline-flex;
    flex: none;
    justify-content: flex-end;
    min-inline-size: 4.5ch;
    font-size: var(--vu-font-size-sm);
    font-variant-numeric: tabular-nums;
    font-weight: var(--vu-font-weight-medium);
    line-height: var(--vu-line-height-snug);
    color: var(--vu-color-foreground);
  }

  [part="mark"] {
    display: inline-flex;
    color: var(--progress-fill-bg);
  }

  [part="value"] > [part="mark"] {
    font-size: 1.375em;
  }

  /* The tick starts when the last stretch has filled. */
  [part="mark"] .drawn-mark[data-drawn] path {
    transition-delay: var(--vu-duration-fast);
  }

  :host([size="sm"]) {
    --progress-track-size: var(--vu-space-1);
  }

  :host([size="lg"]) {
    --progress-track-size: var(--vu-space-3);
    --progress-radius: calc(var(--vu-radius) * 0.75);
  }

  /* Neutral fill: the default intent text colour (>= 4.5:1 on background, both modes). */
  :host([color="default"]) {
    --progress-fill-bg: var(--vu-color-default-text);
  }

  :host([color="primary"]) {
    --progress-fill-bg: var(--vu-color-accent);
  }

  :host([color="success"]) {
    --progress-fill-bg: var(--vu-color-success);
  }

  :host([color="warning"]) {
    --progress-fill-bg: var(--vu-color-warning);
  }

  :host([color="danger"]) {
    --progress-fill-bg: var(--vu-color-danger);
  }

  [part="container"] {
    position: relative;
    inline-size: 100%;
    block-size: var(--progress-track-size);
    border-radius: var(--progress-radius);
    background: var(--progress-track-bg);
    overflow: hidden;
    box-sizing: border-box;
    /* Transparent hairline keeps the track metrics stable (and gives forced colours an edge). */
    border: var(--vu-border-width) solid transparent;
  }

  /* ── Linear ─────────────────────────────────────────────────────────── */

  ${linearFill}

  [part="bar"].linear-fill {
    background: var(--progress-fill-bg);
  }

  [part="buffer"].linear-fill {
    background: var(--progress-buffer-bg);
  }

  ${indeterminateBar('[part="indeterminate"].linear-sweep')}

  [part="indeterminate"].linear-sweep {
    scale: var(--progress-indeterminate-scale, 0.4) 1;
    border-radius: var(--progress-radius);
  }

  /* ── Ring ───────────────────────────────────────────────────────────── */

  :host([variant="ring"]) [part="container"] {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    inline-size: auto;
    block-size: auto;
    overflow: visible;
    background: transparent;
    border: 0;
    border-radius: 0;
  }

  [part="ring"] {
    display: block;
    inline-size: var(--progress-ring-size);
    block-size: var(--progress-ring-size);
    /* Arcs start at 12 o'clock. */
    rotate: -90deg;
    overflow: visible;
  }

  :host([variant="ring"]) [part="container"] > [part="mark"] {
    position: absolute;
    font-size: calc(var(--progress-ring-size) * 0.6);
  }

  [part="ring"] circle {
    r: calc(50% - var(--loader-stroke) / 2);
    cx: 50%;
    cy: 50%;
  }

  ${progressRing('[part="track"]', '[part="bar"].ring-arc, [part="buffer"].ring-arc')}

  [part="buffer"].ring-arc {
    stroke: var(--progress-buffer-bg);
  }

  /* pathLength=100: dasharray / offset are percentages of the circumference. */
  .ring-arc {
    stroke-dasharray: 100 100;
    stroke-dashoffset: calc(100 - var(--progress-ring-value, 0));
    transition: stroke-dashoffset var(--vu-duration-normal) var(--vu-ease-out-cubic);
  }

  /* A zero-length round cap would still paint a dot. */
  .ring-arc.is-empty {
    stroke-opacity: 0;
  }

  /* Indeterminate ring = the shared spinner arc on the progress track colour. */
  ${spinnerArc('[part="indeterminate"].ring-spinner')}

  @media (prefers-reduced-motion: reduce) {
    .ring-arc {
      transition-duration: var(--vu-duration-instant);
    }
  }

  @media (prefers-contrast: more) {
    :host(:not([variant="ring"])) [part="container"] {
      box-shadow: inset 0 0 0 var(--vu-border-width-emphasis) var(--vu-color-border);
    }

    [part="buffer"].linear-fill {
      box-shadow: inset 0 0 0 1px var(--vu-color-border);
    }
  }

  @media (forced-colors: active) {
    :host(:not([variant="ring"])) [part="container"] {
      forced-color-adjust: none;
      background: Canvas;
      box-shadow: inset 0 0 0 1px CanvasText;
    }

    [part="bar"].linear-fill {
      forced-color-adjust: none;
      background: Highlight;
    }

    [part="buffer"].linear-fill {
      forced-color-adjust: none;
      background: Canvas;
      box-shadow: inset 0 0 0 1px CanvasText;
    }

    [part="track"] {
      stroke: CanvasText;
      stroke-opacity: var(--vu-opacity-faint);
    }

    [part="buffer"].ring-arc {
      stroke: GrayText;
    }
  }
`;
