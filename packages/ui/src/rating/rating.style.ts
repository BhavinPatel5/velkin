import { css } from "lit";
import { fieldValidationStyles } from "../internals/form/field-validation.style.js";
import { centreFill, centreFillTokens } from "../internals/styles/centre-fill.css.js";
import { controlSizeMetricsTokens } from "../internals/styles/control-size-metrics.css.js";
import { forcedColorsFocusRing } from "../internals/styles/forced-colors.css.js";

export const ratingStyles = css`
  ${fieldValidationStyles}
  ${controlSizeMetricsTokens}
  ${centreFillTokens}

  :host {
    display: inline-block;
    box-sizing: border-box;
    max-inline-size: 100%;
    font-family: var(--vu-font-sans);
    font-size: var(--vu-csm-field-font-size);
    color: var(--vu-color-foreground);
    --rating-size: 1.25rem;
    --rating-gap: var(--vu-space-half);
    --rating-fill: var(--vu-color-warning);
    /* The 3:1 control edge, so unfilled icons stay visible. */
    --rating-empty: var(--vu-color-control-border);
  }

  :host([hidden]) {
    display: none !important;
  }

  :host([size="sm"]) {
    --rating-size: 1rem;
  }
  :host([size="lg"]) {
    --rating-size: 1.75rem;
    --rating-gap: var(--vu-space-1);
  }

  :host([color="default"]) {
    --rating-fill: var(--vu-color-foreground);
  }
  :host([color="primary"]) {
    --rating-fill: var(--vu-color-accent);
  }
  :host([color="success"]) {
    --rating-fill: var(--vu-color-success);
  }
  :host([color="danger"]) {
    --rating-fill: var(--vu-color-danger);
  }

  .rating-label {
    margin-block-end: var(--vu-space-1);
    font-weight: var(--vu-font-weight-semibold);
    line-height: var(--vu-line-height-snug);
  }
  .rating-label[aria-hidden="true"] {
    display: none;
  }
  :host([validationactive][showerrors]:is(:invalid, [invalid])) .rating-label {
    color: var(--field-error-fg);
  }

  .row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    column-gap: var(--vu-space-2);
    line-height: var(--vu-line-height-snug);
  }

  [part="base"] {
    display: inline-flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--rating-gap);
  }
  /* Small icons sit inside a 24px target: pull the row back so the first one meets the label. */
  [part="base"][role="radiogroup"] {
    margin-inline-start: min(0px, (var(--rating-size) - var(--vu-csm-target-min)) / 2);
  }
  :host([disabled]) [part="base"] {
    opacity: var(--vu-opacity-disabled-control);
  }

  [part="item"] {
    position: relative;
    display: inline-grid;
    place-items: center;
    inline-size: var(--rating-size);
    block-size: var(--rating-size);
    border-radius: var(--vu-radius-sm);
  }

  /* Picking needs the 24px target; a read-only rating sits as tight as text. */
  label[part="item"] {
    inline-size: max(var(--rating-size), var(--vu-csm-target-min));
    block-size: max(var(--rating-size), var(--vu-csm-target-min));
    cursor: pointer;
  }
  :host([disabled]) label[part="item"] {
    cursor: var(--vu-cursor-disabled);
  }

  input {
    position: absolute;
    inset: 0;
    inline-size: 100%;
    block-size: 100%;
    margin: 0;
    opacity: 0;
    cursor: inherit;
  }

  .glyph {
    position: relative;
    display: block;
    inline-size: 1em;
    block-size: 1em;
    font-size: var(--rating-size);
    line-height: 1;
    pointer-events: none;
    transition:
      scale var(--vu-duration-fast) var(--vu-ease-out-cubic),
      translate var(--vu-duration-fast) var(--vu-ease-out-cubic);
  }
  /* Hover answers within one short fade, and the icon under the mouse lifts (expressive only). */
  [part="base"][data-preview] {
    --centre-fill-in: calc(var(--vu-motion-amount, 0) * var(--vu-duration-fast));
  }
  @media (hover: hover) {
    label:hover input:not(:disabled) + .glyph {
      translate: 0 calc(var(--vu-motion-amount, 0) * -0.12em);
    }
  }
  label:active input:not(:disabled) + .glyph {
    scale: 0.96;
  }

  .glyph vu-icon {
    display: block;
    inline-size: 1em;
    block-size: 1em;
  }
  .empty {
    color: var(--rating-empty);
  }
  /* Covered by a full icon: hidden after the fill lands, shown at once when it drains. */
  .empty[data-covered] {
    opacity: 0;
    transition: opacity var(--vu-duration-instant) var(--vu-ease-linear)
      calc(var(--centre-fill-in) + var(--centre-fill-delay));
  }
  /* A clip that starts at the reading edge, so 4.3 fills from the right in RTL. */
  .fill {
    position: absolute;
    inset-block: 0;
    inset-inline-start: 0;
    overflow: hidden;
    color: var(--rating-fill);
  }
  ${centreFill(".fill", ".fill[data-on]")}

  label[part="item"]:has(input:focus-visible) {
    box-shadow: var(--vu-focus-ring);
  }
  ${forcedColorsFocusRing('label[part="item"]:has(input:focus-visible)')}

  [part="hint"],
  [part="error-message"] {
    margin-block-start: var(--vu-space-1);
  }

  @media (prefers-contrast: more) {
    :host(:not([color])),
    :host([color="warning"]) {
      --rating-fill: var(--vu-color-warning-text);
    }
  }

  @media (forced-colors: active) {
    .empty {
      color: GrayText;
    }
    .fill {
      color: Highlight;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .glyph {
      transition-duration: var(--vu-duration-instant);
    }
    label:active input:not(:disabled) + .glyph {
      scale: none;
    }
    label:hover input:not(:disabled) + .glyph {
      translate: none;
    }
    .empty[data-covered] {
      transition: none;
    }
  }
`;
