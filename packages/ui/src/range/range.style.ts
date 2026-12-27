import { css } from "lit";
import { fieldChromeVariantStyles } from "../internals/form/field-chrome.style.js";
import { fieldValidationStyles } from "../internals/form/field-validation.style.js";
import { controlSizeMetricsTokens } from "../internals/styles/control-size-metrics.css.js";
import { digitStyles } from "../internals/styles/rolling-digits.css.js";
import { directionHost } from "../internals/styles/direction.css.js";
import { forcedColorsIndicator } from "../internals/styles/forced-colors.css.js";
import {
  valueBubble,
  valueThumb,
  valueThumbGeometry,
  valueThumbTokens,
} from "../internals/styles/value-thumb.css.js";

/**
 * Track anatomy (all layers span the full track width W, so they share one geometry):
 * - `.range-rail` — clipped rail; `.range-clip` ends at `to`, `.range-highlight` starts at `from`.
 * - `.range-thumb-rail--from` / `--to` — carry the visual thumbs (each sets its own `--value-p`).
 * - `.range-thumb-input--from` / `--to` — native ranges; only their thumbs take pointer input.
 *
 * Fill edges, visual thumb centres and native thumb centres all sit at `tw/2 + p·(W − tw)`
 * (`valueThumbGeometry`, `--value-thumb-w` = native thumb width = `--range-hit`), so the thumb
 * you see is the thumb you press. Track presses seek the nearest thumb in JS.
 * `[dragging]` carries `from` / `to` while a thumb is dragged.
 */
export const rangeStyles = css`
  ${fieldValidationStyles}
  ${fieldChromeVariantStyles}
  ${controlSizeMetricsTokens}
  ${directionHost}
  ${valueThumbTokens}
  ${digitStyles}

  :host {
    display: inline-block;
    box-sizing: border-box;
    inline-size: 100%;
    font-family: var(--vu-font-sans);
    font-size: var(--vu-csm-field-font-size);
    font-weight: var(--vu-font-weight-normal);
    line-height: var(--vu-line-height-snug);
    letter-spacing: var(--vu-letter-spacing-normal);
    -webkit-tap-highlight-color: transparent;

    --range-from-pct: 0%;
    --range-to-pct: 100%;
    --range-highlight-size: 0%;
    /* A 4px rail at every size; the thumb carries the size (20 / 24 / 28). */
    --range-track-size: var(--vu-space-1);
    --value-thumb-size: var(--vu-space-6);
    --range-thumb-size: var(--value-thumb-size);
    /* Native thumb = pointer target: never under the 24px minimum, centred on the visual. */
    --range-hit: max(var(--range-thumb-size), var(--vu-target-min));
    --value-thumb-w: var(--range-hit);
    --range-field-gap: var(--vu-csm-field-gap);

    --range-track-bg: var(--vu-color-surface-tertiary);
    --range-fill-bg: var(--vu-color-accent);
    --range-rail-radius: var(--vu-radius-full);
    --range-rail-edge: transparent;
  }

  :host([size="sm"]) {
    --value-thumb-size: var(--vu-space-5);
  }

  :host([size="lg"]) {
    --value-thumb-size: var(--vu-space-7);
  }

  :host([disabled]) {
    opacity: var(--vu-opacity-disabled-control);
  }

  :host([readonly]) .range-label {
    cursor: default;
  }

  :host([block]) {
    display: block;
    inline-size: 100%;
  }

  .range-field {
    display: flex;
    flex-direction: column;
    align-items: stretch;
    gap: var(--range-field-gap);
    inline-size: 100%;
  }

  .range-label {
    display: block;
    color: var(--vu-color-foreground);
    font-weight: var(--vu-font-weight-normal);
    font-size: inherit;
    line-height: var(--vu-line-height-snug);
    text-align: start;
    cursor: default;
  }

  .range-label[hidden] {
    display: none;
  }

  :host:not(:has([slot="label"])) .range-label:not(:has([part="text"])) {
    display: none;
  }
  :host([data-vu-slots]:not([data-vu-slots~="label"])) .range-label:not(:has([part="text"])) {
    display: none;
  }

  ::slotted(*) {
    font-size: inherit;
    line-height: var(--vu-line-height-snug);
  }

  .range-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--vu-space-2);
    inline-size: 100%;
  }
  /* Hidden only when it holds nothing: no label (string or slotted) and no value summary, so a
     string label stays visible with showvalue="false". */
  :host(:not(:has([slot="label"]))) .range-header:not(:has([part="text"], [part="value"])),
  :host([data-vu-slots]:not([data-vu-slots~="label"]))
    .range-header:not(:has([part="text"], [part="value"])) {
    display: none;
  }

  .range-value {
    color: var(--vu-color-foreground);
    font-size: inherit;
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
    /* "20 – 80 mo" style summaries stay in reading order inside an RTL page. */
    unicode-bidi: plaintext;
  }

  .range-affix {
    color: var(--vu-color-muted);
    font-size: inherit;
  }

  /* Track box: one 24px row at every size (the hit row), rail centred inside. */
  .range-track {
    position: relative;
    box-sizing: border-box;
    inline-size: 100%;
    block-size: var(--range-hit);
    padding: 0;
    border: 0;
    cursor: pointer;
    touch-action: none;
  }

  :host([readonly]) .range-track {
    cursor: default;
  }

  :host([disabled]) .range-track {
    cursor: var(--vu-cursor-disabled);
  }

  .range-rail {
    position: absolute;
    inset-inline: 0;
    inset-block-start: 50%;
    box-sizing: border-box;
    block-size: var(--range-track-size);
    translate: 0 -50%;
    border-radius: var(--range-rail-radius);
    background-color: var(--range-track-bg);
    transition: scale var(--vu-duration-normal) var(--vu-ease-pop);
    /* Outline edge drawn as an inset ring so the fill keeps the full track width. */
    box-shadow: inset 0 0 0 var(--vu-border-width) var(--range-rail-edge);
    overflow: hidden;
    pointer-events: none;
  }

  /* Expressive motion only: the rail swells to twice its size while it is held. */
  :host([dragging]) .range-rail {
    scale: 1 calc(1 + var(--vu-motion-amount, 0));
  }
  @media (prefers-reduced-motion: reduce) {
    .range-rail {
      transition-duration: var(--vu-duration-instant);
    }
  }

  .range-highlight {
    background-color: var(--range-fill-bg);
  }

  /* Where both native thumbs overlap, the host raises the one that can still move. */
  .range-thumb-input--front {
    z-index: 1;
  }

  .range-thumb-input {
    position: absolute;
    inset: 0;
    inline-size: 100%;
    block-size: 100%;
    margin: 0;
    padding: 0;
    appearance: none;
    -webkit-appearance: none;
    background: transparent;
    /* Only the native thumb takes pointer input; the track seeks in JS. */
    pointer-events: none;
    cursor: inherit;
  }

  .range-thumb-input::-webkit-slider-runnable-track {
    -webkit-appearance: none;
    appearance: none;
    block-size: var(--range-hit);
    background: transparent;
    border: 0;
  }

  .range-thumb-input::-moz-range-track {
    block-size: var(--range-hit);
    background: transparent;
    border: 0;
  }

  /* Transparent native thumb = the pointer target, exactly the size the geometry assumes. */
  .range-thumb-input::-webkit-slider-thumb {
    -webkit-appearance: none;
    appearance: none;
    pointer-events: auto;
    inline-size: var(--range-hit);
    block-size: var(--range-hit);
    margin: 0;
    border: 0;
    border-radius: var(--vu-radius-full);
    background: transparent;
    box-shadow: none;
    cursor: grab;
  }

  .range-thumb-input::-moz-range-thumb {
    pointer-events: auto;
    inline-size: var(--range-hit);
    block-size: var(--range-hit);
    border: 0;
    border-radius: var(--vu-radius-full);
    background: transparent;
    box-shadow: none;
    cursor: grab;
  }

  /* Focus is drawn on the visual thumb (valueThumb focus selector below). */
  .range-thumb-input:focus,
  .range-thumb-input:focus-visible {
    outline: none;
  }

  /* Separate rules: an unknown vendor pseudo-element would invalidate a shared list. */
  .range-thumb-input:active::-webkit-slider-thumb {
    cursor: grabbing;
  }

  .range-thumb-input:active::-moz-range-thumb {
    cursor: grabbing;
  }

  :host([dragging]) .range-track {
    cursor: grabbing;
  }

  :host([readonly]) .range-thumb-input::-webkit-slider-thumb {
    cursor: default;
  }

  :host([readonly]) .range-thumb-input::-moz-range-thumb {
    cursor: default;
  }

  :host([disabled]) .range-thumb-input::-webkit-slider-thumb {
    cursor: var(--vu-cursor-disabled);
  }

  :host([disabled]) .range-thumb-input::-moz-range-thumb {
    cursor: var(--vu-cursor-disabled);
  }

  ${valueThumbGeometry({
    rail: ".range-thumb-rail",
    rangeClip: ".range-clip",
    rangeFill: ".range-highlight",
    animate: true,
  })}

  /* Anchor each thumb layer by its inline END on the thumb centre (the layer lies before the
     thumb) instead of its start: the full-track box then never reaches past the track end, so a
     wide range cannot give the page a horizontal scrollbar. The overflow falls on the start side,
     which is not scrollable in either direction, and nothing is clipped (rings stay whole). */
  .range-thumb-rail {
    justify-content: flex-end;
    translate: calc(
        var(--vu-dir, 1) *
          (
            var(--value-thumb-w, var(--value-thumb-size)) / 2 + var(--value-p, 0) *
              (100% - var(--value-thumb-w, var(--value-thumb-size))) - 100%
          )
      )
      0;
  }

  .range-thumb-rail > * {
    margin-inline-start: 0;
    margin-inline-end: calc(var(--value-thumb-size) / -2);
  }

  ${valueThumb({
    thumb: ".range-thumb-visual",
    /* Per thumb, so focus (and its forced-colours outline) marks only one. */
    focus:
      ".range-track:has(.range-thumb-input--from:focus-visible) .range-thumb-visual--from, .range-track:has(.range-thumb-input--to:focus-visible) .range-thumb-visual--to",
    hover: ":host(:not([disabled]):not([readonly])) .range-track:hover .range-thumb-visual",
    active:
      ':host(:not([disabled]):not([readonly])) .range-track:has(.range-thumb-input--from:active) .range-thumb-visual--from, :host(:not([disabled]):not([readonly])) .range-track:has(.range-thumb-input--to:active) .range-thumb-visual--to, :host([dragging="from"]) .range-thumb-visual--from, :host([dragging="to"]) .range-thumb-visual--to',
  })}

  .range-thumb-visual {
    pointer-events: none;
  }

  ${valueBubble({
    bubble: ".range-bubble",
    active:
      ':host([dragging="from"]) .range-bubble--from, :host([dragging="to"]) .range-bubble--to',
  })}

  :host([validationactive][showerrors]:is(:invalid, [invalid])) .range-highlight {
    background-color: var(--fc-interaction-color);
  }

  @media (prefers-reduced-transparency: reduce) {
    :host([disabled]) {
      opacity: 1;
      filter: grayscale(1);
    }
  }

  @media (prefers-contrast: more) {
    :host {
      --value-thumb-ring-width: var(--vu-border-width-emphasis);
    }
  }

  @media (forced-colors: active) {
    .range-rail {
      background-color: Canvas;
      outline: var(--vu-border-width) solid CanvasText;
      outline-offset: calc(-1 * var(--vu-border-width));
    }
  }

  ${forcedColorsIndicator(".range-highlight")}
`;
