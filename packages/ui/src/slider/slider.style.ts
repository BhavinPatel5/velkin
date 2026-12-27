import { css } from "lit";
import { fieldChromeVariantStyles } from "../internals/form/field-chrome.style.js";
import { fieldValidationStyles } from "../internals/form/field-validation.style.js";
import { controlSizeMetricsTokens } from "../internals/styles/control-size-metrics.css.js";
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
 * - `.slider-rail` — clipped rail; `.slider-highlight` inside is the fill.
 * - `.slider-thumb-rail` — carries the visual thumb.
 * - `.slider-thumb-input` — native range; only its thumb takes pointer input.
 *
 * Fill end, visual thumb centre and native thumb centre all sit at `tw/2 + p·(W − tw)`
 * (`valueThumbGeometry`, `--value-thumb-w` = native thumb width = `--slider-hit`), so the thumb
 * you see is the thumb you press. Track presses seek in JS.
 */
export const sliderStyles = css`
  ${fieldValidationStyles}
  ${fieldChromeVariantStyles}
  ${controlSizeMetricsTokens}
  ${directionHost}
  ${valueThumbTokens}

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

    --slider-fill-pct: 50%;
    /* A 4px rail at every size; the thumb carries the size (20 / 24 / 28). */
    --slider-track-size: var(--vu-space-1);
    --value-thumb-size: var(--vu-space-6);
    --slider-thumb-size: var(--value-thumb-size);
    /* Native thumb = pointer target: never under the 24px minimum, centred on the visual. */
    --slider-hit: max(var(--slider-thumb-size), var(--vu-target-min));
    --value-thumb-w: var(--slider-hit);
    --slider-field-gap: var(--vu-csm-field-gap);

    --slider-track-bg: var(--vu-color-surface-tertiary);
    --slider-fill-bg: var(--vu-color-accent);
    --slider-rail-radius: var(--vu-radius-full);
    --slider-rail-edge: transparent;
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

  :host([readonly]) .slider-label {
    cursor: default;
  }

  :host([block]) {
    display: block;
    inline-size: 100%;
  }

  .slider-field {
    display: flex;
    flex-direction: column;
    align-items: stretch;
    gap: var(--slider-field-gap);
    inline-size: 100%;
  }

  .slider-label {
    display: block;
    color: var(--vu-color-foreground);
    font-weight: var(--vu-font-weight-normal);
    font-size: inherit;
    line-height: var(--vu-line-height-snug);
    text-align: start;
    cursor: default;
  }

  .slider-label[hidden] {
    display: none;
  }

  :host:not(:has([slot="label"])) .slider-label:not(:has([part="text"])) {
    display: none;
  }
  :host([data-vu-slots]:not([data-vu-slots~="label"])) .slider-label:not(:has([part="text"])) {
    display: none;
  }

  ::slotted(*) {
    font-size: inherit;
    line-height: var(--vu-line-height-snug);
  }

  .slider-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--vu-space-2);
    inline-size: 100%;
  }
  /* Hidden only when it holds nothing: no label (string or slotted) and no value summary, so a
     string label stays visible with showvalue="false". */
  :host(:not(:has([slot="label"]))) .slider-header:not(:has([part="text"], [part="value"])),
  :host([data-vu-slots]:not([data-vu-slots~="label"]))
    .slider-header:not(:has([part="text"], [part="value"])) {
    display: none;
  }

  .slider-value {
    color: var(--vu-color-foreground);
    font-size: inherit;
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
    /* "$40 / mo" stays in reading order inside an RTL page. */
    unicode-bidi: plaintext;
  }

  .slider-affix {
    color: var(--vu-color-muted);
    font-size: inherit;
  }

  /* Track box: one 24px row at every size (the hit row), rail centred inside. */
  .slider-track {
    position: relative;
    box-sizing: border-box;
    inline-size: 100%;
    block-size: var(--slider-hit);
    padding: 0;
    border: 0;
    cursor: pointer;
    touch-action: none;
  }

  :host([readonly]) .slider-track {
    cursor: default;
  }

  :host([disabled]) .slider-track {
    cursor: var(--vu-cursor-disabled);
  }

  .slider-rail {
    position: absolute;
    inset-inline: 0;
    inset-block-start: 50%;
    box-sizing: border-box;
    block-size: var(--slider-track-size);
    translate: 0 -50%;
    border-radius: var(--slider-rail-radius);
    background-color: var(--slider-track-bg);
    transition: scale var(--vu-duration-normal) var(--vu-ease-pop);
    /* Outline edge drawn as an inset ring so the fill keeps the full track width. */
    box-shadow: inset 0 0 0 var(--vu-border-width) var(--slider-rail-edge);
    overflow: hidden;
    pointer-events: none;
  }

  /* Expressive motion only: the rail swells to twice its size while it is held. */
  :host([dragging]) .slider-rail {
    scale: 1 calc(1 + var(--vu-motion-amount, 0));
  }
  @media (prefers-reduced-motion: reduce) {
    .slider-rail {
      transition-duration: var(--vu-duration-instant);
    }
  }

  .slider-highlight {
    background-color: var(--slider-fill-bg);
  }

  .slider-thumb-input {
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

  .slider-thumb-input::-webkit-slider-runnable-track {
    -webkit-appearance: none;
    appearance: none;
    block-size: var(--slider-hit);
    background: transparent;
    border: 0;
  }

  .slider-thumb-input::-moz-range-track {
    block-size: var(--slider-hit);
    background: transparent;
    border: 0;
  }

  /* Transparent native thumb = the pointer target, exactly the size the geometry assumes. */
  .slider-thumb-input::-webkit-slider-thumb {
    -webkit-appearance: none;
    appearance: none;
    pointer-events: auto;
    inline-size: var(--slider-hit);
    block-size: var(--slider-hit);
    margin: 0;
    border: 0;
    border-radius: var(--vu-radius-full);
    background: transparent;
    box-shadow: none;
    cursor: grab;
  }

  .slider-thumb-input::-moz-range-thumb {
    pointer-events: auto;
    inline-size: var(--slider-hit);
    block-size: var(--slider-hit);
    border: 0;
    border-radius: var(--vu-radius-full);
    background: transparent;
    box-shadow: none;
    cursor: grab;
  }

  /* Focus is drawn on the visual thumb (valueThumb focus selector below). */
  .slider-thumb-input:focus,
  .slider-thumb-input:focus-visible {
    outline: none;
  }

  /* Separate rules: an unknown vendor pseudo-element would invalidate a shared list. */
  .slider-thumb-input:active::-webkit-slider-thumb {
    cursor: grabbing;
  }

  .slider-thumb-input:active::-moz-range-thumb {
    cursor: grabbing;
  }

  :host([dragging]) .slider-track {
    cursor: grabbing;
  }

  :host([readonly]) .slider-thumb-input::-webkit-slider-thumb {
    cursor: default;
  }

  :host([readonly]) .slider-thumb-input::-moz-range-thumb {
    cursor: default;
  }

  :host([disabled]) .slider-thumb-input::-webkit-slider-thumb {
    cursor: var(--vu-cursor-disabled);
  }

  :host([disabled]) .slider-thumb-input::-moz-range-thumb {
    cursor: var(--vu-cursor-disabled);
  }

  ${valueThumbGeometry({
    rail: ".slider-thumb-rail",
    fill: ".slider-highlight",
    animate: true,
  })}

  /* Anchor each thumb layer by its inline END on the thumb centre (the layer lies before the
     thumb) instead of its start: the full-track box then never reaches past the track end, so a
     wide slider cannot give the page a horizontal scrollbar. The overflow falls on the start side,
     which is not scrollable in either direction, and nothing is clipped (rings stay whole). */
  .slider-thumb-rail {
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

  .slider-thumb-rail > * {
    margin-inline-start: 0;
    margin-inline-end: calc(var(--value-thumb-size) / -2);
  }

  ${valueThumb({
    thumb: ".slider-thumb-visual",
    focus: ".slider-track:has(.slider-thumb-input:focus-visible) .slider-thumb-visual",
    hover: ":host(:not([disabled]):not([readonly])) .slider-track:hover .slider-thumb-visual",
    active:
      ":host(:not([disabled]):not([readonly])) .slider-track:has(.slider-thumb-input:active) .slider-thumb-visual, :host([dragging]) .slider-thumb-visual",
  })}

  .slider-thumb-visual {
    pointer-events: none;
  }

  ${valueBubble({
    bubble: ".slider-bubble",
    active: ":host([dragging]) .slider-bubble",
  })}

  :host([validationactive][showerrors]:is(:invalid, [invalid])) .slider-highlight {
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
    .slider-rail {
      background-color: Canvas;
      outline: var(--vu-border-width) solid CanvasText;
      outline-offset: calc(-1 * var(--vu-border-width));
    }
  }

  ${forcedColorsIndicator(".slider-highlight")}
`;
