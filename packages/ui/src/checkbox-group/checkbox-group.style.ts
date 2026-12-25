import { css } from "lit";
import { fieldValidationStyles } from "../internals/form/field-validation.style.js";
import { controlSizeMetricsTokens } from "../internals/styles/control-size-metrics.css.js";

export const checkboxGroupStyles = css`
  ${fieldValidationStyles}
  ${controlSizeMetricsTokens}

  :host {
    display: block;
    box-sizing: border-box;
    font-family: var(--vu-font-sans);
    font-size: var(--vu-csm-field-font-size);
    /* Shared with vu-radio-group: one selection-group rhythm. With the label
       line box, the row pitch stays at or above the 24px target at every size. */
    --selection-group-gap: var(--vu-space-2);
    --selection-group-column-gap: var(--vu-space-4);
    --cbg-gap: var(--selection-group-gap);
    --cbg-column-gap: var(--selection-group-column-gap);
  }

  /* Cards and columns fill the row in vu-form and vu-fieldset, which align fields to the start. */
  :host([variant="card"]),
  :host([columns]:not([columns="0"])) {
    align-self: stretch;
  }

  :host([size="sm"]) {
    --selection-group-gap: var(--vu-space-1-5);
    --selection-group-column-gap: var(--vu-space-3);
  }

  :host([size="lg"]) {
    --selection-group-gap: var(--vu-space-2-5);
    --selection-group-column-gap: var(--vu-space-5);
  }

  .checkbox-field {
    display: flex;
    flex-direction: column;
    align-items: stretch;
    min-inline-size: 0;
  }

  .cbg-label {
    text-align: start;
    color: var(--vu-color-foreground);
    font-size: var(--vu-csm-field-font-size);
    font-weight: var(--vu-font-weight-semibold);
    line-height: var(--vu-line-height-snug);
    /* 6px to the first option, as a field label sits above its field (2px crowded it). */
    margin-block-end: var(--vu-space-1-5);
  }

  .cbg-label-text {
    font-weight: var(--vu-font-weight-semibold);
  }

  ::slotted(*) {
    font-size: inherit;
    line-height: var(--vu-line-height-snug);
  }

  [part="base"] {
    display: flex;
    flex-direction: column;
    align-items: stretch;
    gap: var(--cbg-gap);
    min-inline-size: 0;
  }

  [part="legend"] {
    font-size: var(--vu-csm-field-font-size);
    font-weight: var(--vu-font-weight-medium);
    color: var(--vu-color-muted);
    line-height: var(--vu-line-height-snug);
    padding: 0;
    margin: 0;
  }

  [part="fields"] {
    display: flex;
    flex-direction: column;
    align-items: stretch;
    gap: var(--cbg-gap);
    min-inline-size: 0;
  }

  :host([orientation="horizontal"]) [part="fields"] {
    flex-direction: row;
    flex-wrap: wrap;
    column-gap: var(--cbg-column-gap);
    row-gap: var(--cbg-gap);
    align-items: center;
  }

  ::slotted(vu-checkbox) {
    min-inline-size: 0;
  }

  [part="fields"].cards,
  :host([orientation="horizontal"]) [part="fields"].cards {
    gap: var(--vu-space-3);
    align-items: stretch;
  }

  /* Up to --_columns equal columns, fewer when one would be narrower than the minimum. */
  [part="fields"].grid,
  :host([orientation="horizontal"]) [part="fields"].grid {
    --_gap: var(--cbg-column-gap);
    display: grid;
    column-gap: var(--_gap);
    align-items: stretch;
    grid-template-columns: repeat(
      auto-fit,
      minmax(
        min(
          100%,
          max(
            var(--checkbox-group-column-min, 12rem),
            (100% - (var(--_columns) - 1) * var(--_gap)) / var(--_columns)
          )
        ),
        1fr
      )
    );
  }
  [part="fields"].grid.cards {
    --_gap: var(--vu-space-3);
  }

  .checkbox-hint {
    font-size: var(--vu-font-size-xs);
    line-height: var(--vu-line-height-normal);
    color: var(--vu-color-muted);
    white-space: normal;
    pointer-events: none;
    margin-inline-start: 0;
    margin-block-start: var(--vu-space-half);
    max-inline-size: 100%;
    text-align: start;
    font-family: var(--vu-font-sans);
  }

  .error-message {
    font-size: var(--vu-font-size-xs);
    line-height: var(--vu-line-height-normal);
    color: var(--vu-color-danger-text);
    white-space: normal;
    pointer-events: none;
    margin-inline-start: 0;
    margin-block-start: var(--vu-space-half);
    max-inline-size: 100%;
    text-align: start;
    font-family: var(--vu-font-sans);
  }

  .cbg-label[aria-hidden="true"],
  [part="legend"][aria-hidden="true"] {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    padding: 0;
    margin: -1px;
    overflow: hidden;
    clip: rect(0, 0, 0, 0);
    white-space: nowrap;
    border: 0;
  }

  @media (prefers-contrast: more) {
    .cbg-label {
      font-weight: var(--vu-font-weight-bold);
    }
    .error-message {
      font-weight: var(--vu-font-weight-semibold);
    }
  }

  @media (prefers-reduced-transparency: reduce) {
    :host([disabled]) ::slotted(vu-checkbox) {
      filter: grayscale(1);
    }
  }

  @media (forced-colors: active) {
    .error-message {
      color: CanvasText;
    }
  }
`;
