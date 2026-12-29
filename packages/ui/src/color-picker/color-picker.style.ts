import { css } from "lit";
import { controlSizeMetricsTokens } from "../internals/styles/control-size-metrics.css.js";
import { fieldValidationStyles } from "../internals/form/field-validation.style.js";
import { overlaySurfaceGuard } from "../internals/styles/overlay-surface-guard.css.js";
import { overlaySurface, overlaySurfaceTokens } from "../internals/styles/overlay-surface.css.js";
import { pressFeedback, pressFeedbackTokens } from "../internals/styles/press-feedback.css.js";
import {
  glassOverlayHost,
  glassReducedTransparency,
} from "../internals/styles/glass-surface.css.js";

export const colorPickerStyles = css`
  ${fieldValidationStyles}
  ${overlaySurfaceGuard}
  ${glassOverlayHost}
  ${glassReducedTransparency}
  ${overlaySurfaceTokens}
  ${controlSizeMetricsTokens}
  ${pressFeedbackTokens}

  :host {
    display: inline-block;
    box-sizing: border-box;
    color: var(--vu-color-foreground);
    font-family: var(--vu-font-sans);

    --color-picker-width: calc(var(--vu-space-8) * 9);

    --color-picker-area-size: var(--color-picker-width);
    --color-picker-trigger-size: var(--vu-csm-field-min-block-size);
    --color-picker-trigger-radius: var(--vu-radius-full);

    --color-picker-popover-padding: var(--vu-space-3);

    /* Inline fields share the vu-input height, type and corner at every size. */
    --color-picker-row-height: var(--vu-csm-field-min-block-size);
    --color-picker-field-radius: var(--vu-csm-field-radius);
    --color-picker-check: var(--vu-space-2);

    /* Panel = shared overlay surface (radius, stroke, fill, shadow). */
    --overlay-surface-pad: var(--color-picker-popover-padding);
  }

  .color-picker-field {
    display: flex;
    flex-direction: column;
    align-items: stretch;
    min-inline-size: 0;
  }

  .error-message {
    margin-block-start: var(--vu-space-half);
  }

  :host([trigger="swatch"]) {
    inline-size: auto;
  }

  /* Native controls inside are disabled; the host only dims and shows the disabled cursor. */
  :host([disabled]) {
    opacity: var(--vu-opacity-disabled-control);
    cursor: var(--vu-cursor-disabled);
  }

  /* The host dims once; children relayed disabled must not dim again (no :host-context). */
  :host([disabled]) :is(vu-color-area, vu-color-slider, vu-color-swatch) {
    opacity: 1;
  }

  [part="base"]:focus,
  [part="base"]:focus-visible,
  [part="sliders"]:focus,
  [part="sliders"]:focus-visible,
  [part="row"]:focus,
  [part="row"]:focus-visible,
  [part="swatches"]:focus,
  [part="swatches"]:focus-visible {
    outline: none;
  }

  vu-color-area:focus,
  vu-color-area:focus-visible,
  vu-color-slider:focus,
  vu-color-slider:focus-visible {
    outline: none;
  }

  [part="base"] {
    display: grid;
    gap: var(--vu-space-3);

    inline-size: min(
      var(--color-picker-width),
      var(--color-picker-area-size, var(--color-picker-width))
    );
    min-inline-size: 0;
    max-inline-size: 100%;
    padding: 0;
  }

  :host(:not([showarea])) [part="base"] {
    inline-size: var(--color-picker-width);
  }

  :host([sliderorientation="vertical"]) [part="sliders"] {
    display: flex;
    flex-direction: row;
    align-items: stretch;
    justify-content: center;
    gap: var(--vu-space-3);
    min-block-size: min(
      calc(var(--vu-space-12) * 4),
      var(--color-picker-area-size, var(--color-picker-width))
    );
  }

  :host([sliderorientation="vertical"]) [part="sliders"] vu-color-slider {
    --color-slider-length: min(
      calc(var(--vu-space-12) * 4),
      var(--color-picker-area-size, var(--color-picker-width))
    );
    block-size: var(--color-slider-length);
    inline-size: auto;
  }

  [part="trigger"] {
    appearance: none;
    -webkit-appearance: none;
    inline-size: var(--color-picker-trigger-size);
    block-size: var(--color-picker-trigger-size);
    padding: 0;
    border: var(--vu-border-width) solid var(--vu-color-border);
    border-radius: var(--color-picker-trigger-radius);
    cursor: pointer;
    color: inherit;
    font: inherit;

    background:
      linear-gradient(
        var(--color-picker-preview-color, transparent),
        var(--color-picker-preview-color, transparent)
      ),
      linear-gradient(
        45deg,
        color-mix(in oklab, currentColor 14%, transparent) 25%,
        transparent 25%,
        transparent 75%,
        color-mix(in oklab, currentColor 14%, transparent) 75%
      ),
      linear-gradient(
        45deg,
        color-mix(in oklab, currentColor 14%, transparent) 25%,
        transparent 25%,
        transparent 75%,
        color-mix(in oklab, currentColor 14%, transparent) 75%
      );
    background-size:
      100% 100%,
      var(--color-picker-check) var(--color-picker-check),
      var(--color-picker-check) var(--color-picker-check);
    background-position:
      0 0,
      0 0,
      calc(var(--color-picker-check) / 2) calc(var(--color-picker-check) / 2);
    transition:
      box-shadow var(--vu-duration-fast) var(--vu-ease-out-cubic),
      var(--press-transition);
  }
  /* Hover lift uses the elevation key shadow (no currentColor glow in dark mode). */
  ${pressFeedback('[part="trigger"]', {
    mode: "scale",
    lift: true,
    transition: false,
    active: '[part="trigger"]:not([disabled]):active',
    hover: '[part="trigger"]:not([disabled]):hover',
  })}
  [part="trigger"]:focus-visible {
    outline: none;
    box-shadow: var(--vu-focus-ring);
  }
  [part="trigger"][disabled] {
    cursor: var(--vu-cursor-disabled);
    opacity: var(--vu-opacity-disabled-control);
  }
  /* Host already dims — avoid stacking with trigger/child disabled opacity. */
  :host([disabled]) [part="trigger"][disabled] {
    opacity: 1;
  }

  @media (prefers-reduced-motion: reduce) {
    [part="trigger"],
    [part="popover"] {
      transition-duration: var(--vu-duration-instant);
    }
  }

  @media (prefers-contrast: more) {
    [part="trigger"],
    [part="preview"],
    [part="input"],
    [part="format"] {
      border-width: var(--vu-border-width-emphasis);
    }
  }

  @media (prefers-reduced-transparency: reduce) {
    [part="popover"] {
      background: var(--vu-color-overlay);
      backdrop-filter: none;
      -webkit-backdrop-filter: none;
    }
    :host([disabled]) {
      opacity: 1;
      filter: grayscale(1);
    }
  }

  ${overlaySurface('[part="popover"]')}

  [part="popover"] {
    margin: 0;
    overflow: visible;
    inline-size: max-content;
    position: fixed;
    /* Physical on purpose: the popover controller measures viewport x/y. The UA popover style sets
       inset: 0; with both left and right set, RTL resolves the over-constraint by dropping
       left, so the far edges must be released. */
    left: var(--color-picker-pop-left, 0);
    top: var(--color-picker-pop-top, 0);
    right: auto;
    bottom: auto;
  }
  [part="popover"]:focus,
  [part="popover"]:focus-within {
    outline: none;
  }

  [part="popover"] [part="base"] {
    inline-size: min(
      var(--color-picker-width),
      var(--color-picker-area-size, var(--color-picker-width))
    );
  }

  @media (forced-colors: active) {
    [part="trigger"] {
      forced-color-adjust: none;
      border-color: CanvasText;
    }
    [part="trigger"]:focus-visible {
      outline: var(--vu-border-width-emphasis) solid CanvasText;
      outline-offset: var(--vu-space-half);
    }
    [part="popover"] {
      background: Canvas;
      box-shadow: none;
    }
  }

  [part="sliders"] {
    display: grid;
    gap: var(--vu-space-2);
  }

  [part="row"] {
    display: flex;
    align-items: stretch;
    gap: var(--vu-space-2);
    block-size: var(--color-picker-row-height);
  }

  [part="preview"],
  [part="input"],
  [part="format-dropdown"],
  [part="format"] {
    box-sizing: border-box;
    block-size: 100%;
    margin: 0;
    border-radius: var(--color-picker-field-radius);
    font: inherit;
    line-height: var(--vu-line-height-none);
  }

  [part="preview"] {
    border-radius: var(--vu-radius-full);
    inline-size: var(--color-picker-row-height);
    flex: 0 0 auto;
    background:
      linear-gradient(
        var(--color-picker-preview-color, transparent),
        var(--color-picker-preview-color, transparent)
      ),
      linear-gradient(
        45deg,
        color-mix(in oklab, currentColor 14%, transparent) 25%,
        transparent 25%,
        transparent 75%,
        color-mix(in oklab, currentColor 14%, transparent) 75%
      ),
      linear-gradient(
        45deg,
        color-mix(in oklab, currentColor 14%, transparent) 25%,
        transparent 25%,
        transparent 75%,
        color-mix(in oklab, currentColor 14%, transparent) 75%
      );
    background-size:
      100% 100%,
      var(--color-picker-check) var(--color-picker-check),
      var(--color-picker-check) var(--color-picker-check);
    background-position:
      0 0,
      0 0,
      calc(var(--color-picker-check) / 2) calc(var(--color-picker-check) / 2);
    box-shadow: inset 0 0 0 var(--vu-border-width)
      color-mix(in oklab, currentColor 14%, transparent);
  }

  [part="input"] {
    flex: 1 1 auto;
    min-inline-size: 0;
    inline-size: 100%;
    padding: 0 var(--vu-csm-field-px);
    border: var(--vu-border-width) solid var(--vu-color-field-border);
    background: var(--vu-color-field);
    color: var(--vu-color-field-foreground);
    font-size: var(--vu-csm-field-font-size);
    font-variant-numeric: tabular-nums;
    text-transform: lowercase;
    transition:
      border-color var(--vu-duration-normal) var(--vu-ease-out-cubic),
      box-shadow var(--vu-duration-normal) var(--vu-ease-out-cubic);
  }
  @media (hover: hover) {
    [part="input"]:not(:disabled):hover,
    [part="format"]:not(:disabled):hover {
      border-color: var(--vu-color-field-border-hover);
    }
  }
  /* Same focus model as vu-input: border tint + token ring. */
  [part="input"]:focus-visible {
    outline: none;
    border-color: var(--vu-color-field-border-focus);
    box-shadow: var(--vu-focus-ring);
  }
  [part="input"][aria-invalid="true"] {
    --vu-focus-ring: var(--field-invalid-focus-ring);
    border-color: var(--vu-color-danger);
  }
  /* Colour codes always read left to right (dir="ltr" keeps "#" and "rgb(" in place); in an RTL
     layout the value still hugs the inline-start (right) edge of the field. */
  :host(:dir(rtl)) [part="input"] {
    text-align: right;
  }

  [part="format-dropdown"] {
    flex: 0 0 auto;
    display: block; /* So its height 100% works on child */
  }

  [part="format-dropdown"]::part(trigger) {
    block-size: 100%;
  }

  [part="format"] {
    appearance: none;
    -webkit-appearance: none;
    flex: 0 0 auto;
    display: inline-flex;
    align-items: center;
    padding-block: 0;
    gap: var(--vu-space-half);
    padding-inline: var(--vu-space-2) var(--vu-space-1);
    border: var(--vu-border-width) solid var(--vu-color-field-border);
    background-color: var(--vu-color-field);
    color: var(--vu-color-field-foreground);
    font-size: calc(var(--vu-csm-field-font-size) * 0.85);
    letter-spacing: var(--vu-letter-spacing-wide);
    text-transform: uppercase;
    cursor: pointer;
    transition:
      border-color var(--vu-duration-normal) var(--vu-ease-out-cubic),
      box-shadow var(--vu-duration-normal) var(--vu-ease-out-cubic);
  }
  /* Pop-up menu glyph: the same up / down pair as vu-combobox. */
  /* The old name shrinks away over the new one. */
  .format-box {
    position: relative;
    display: inline-flex;
  }
  [part="format"] vu-icon {
    font-size: var(--vu-csm-field-icon-size);
  }
  [part="format"]:focus-visible {
    outline: none;
    border-color: var(--vu-color-field-border-focus);
    box-shadow: var(--vu-focus-ring);
  }

  [part="swatches"] {
    display: flex;
    flex-wrap: wrap;
    gap: var(--vu-space-1-5);
    margin-block-start: var(--vu-space-1);
  }

  vu-color-area {
    --color-area-size: min(
      var(--color-picker-area-size, var(--color-picker-width)),
      var(--color-picker-width)
    );
    justify-self: center;
  }

  [part="popover"] vu-color-area {
    /* Concentric with the overlay corner. */
    --color-area-radius: max(
      var(--vu-radius-xs),
      calc(var(--vu-radius-overlay) - var(--color-picker-popover-padding))
    );
  }

  vu-color-slider {
    --color-slider-length: 100%;
    inline-size: 100%;
  }

  @media (forced-colors: active) {
    [part="preview"],
    [part="input"],
    [part="format"] {
      forced-color-adjust: none;
      border-color: CanvasText;
    }
    [part="preview"] {
      box-shadow: inset 0 0 0 1px CanvasText;
    }
    [part="input"]:focus-visible,
    [part="format"]:focus-visible {
      outline: var(--vu-border-width-emphasis) solid CanvasText;
      outline-offset: var(--vu-space-half);
    }
  }
`;
