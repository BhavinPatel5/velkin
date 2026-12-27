import { css } from "lit";
import { fieldValidationStyles } from "../internals/form/field-validation.style.js";
import { partPresence, partPresenceTokens } from "../internals/styles/part-presence.css.js";
import { collapseWhenSlotMissing } from "../internals/styles/slot-collapse.css.js";

export const fieldsetStyles = css`
  ${fieldValidationStyles}
  ${partPresenceTokens}

  :host {
    display: block;
    box-sizing: border-box;
    /* Full width in the start-aligned column of vu-form. */
    align-self: stretch;
    min-inline-size: 0;
    font-family: var(--vu-font-sans);
    color: var(--vu-color-foreground);
    --fieldset-pad: var(--vu-space-3-5);
    --fieldset-gap: var(--vu-space-4);
    --fieldset-column-min: 12rem;
    --fieldset-legend-size: var(--vu-font-size-md);
  }

  :host([hidden]) {
    display: none !important;
  }

  :host([size="sm"]) {
    --fieldset-pad: var(--vu-space-2-5);
    --fieldset-gap: var(--vu-space-3);
    --fieldset-legend-size: var(--vu-font-size-sm);
  }
  :host([size="lg"]) {
    --fieldset-pad: var(--vu-space-5);
    --fieldset-gap: var(--vu-space-5);
    --fieldset-legend-size: var(--vu-font-size-lg);
  }
  :host([variant="ghost"]) {
    --fieldset-pad: 0px;
  }

  [part="base"] {
    display: flex;
    flex-direction: column;
    gap: var(--fieldset-gap);
    box-sizing: border-box;
    padding: var(--fieldset-pad);
    border-radius: var(--vu-radius-surface);
  }
  :host([variant="elevated"]) [part="base"] {
    border: var(--vu-border-width) solid var(--vu-color-border);
    background: var(--vu-color-surface);
    color: var(--vu-color-surface-foreground);
    box-shadow: var(--vu-shadow-surface);
  }
  :host([variant="soft"]) [part="base"] {
    border: var(--vu-border-width) solid transparent;
    background: var(--vu-color-fill-secondary);
  }

  [part="legend"] {
    font-size: var(--fieldset-legend-size);
    font-weight: var(--vu-font-weight-semibold);
    line-height: var(--vu-line-height-snug);
    overflow-wrap: anywhere;
  }
  /* The description sits close under its legend. */
  [part="legend"].described {
    margin-block-end: calc(var(--vu-space-half) - var(--fieldset-gap));
  }
  ${collapseWhenSlotMissing("legend", '[part="legend"]:not(.has-text)')}

  [part="description"] {
    font-size: var(--vu-font-size-sm);
    overflow-wrap: anywhere;
  }
  ${collapseWhenSlotMissing("description", '[part="description"]:not(.has-text)')}

  /* As in vu-form: fields keep their own width, a block field fills the row. */
  [part="fields"] {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: var(--fieldset-gap);
    min-inline-size: 0;
  }
  /* Up to the asked number of equal columns, fewer once one would get too narrow. */
  [part="fields"].grid {
    display: grid;
    align-items: start;
    grid-template-columns: repeat(
      auto-fill,
      minmax(
        min(
          100%,
          max(
            var(--fieldset-column-min),
            (100% - (var(--_columns) - 1) * var(--fieldset-gap)) / var(--_columns)
          )
        ),
        1fr
      )
    );
  }

  /* The gap above belongs to the text, so it opens and closes with it. */
  [part="error-message"] {
    margin-block-start: calc(-1 * var(--fieldset-gap));
  }
  ${partPresence(".error-reveal", { axis: "block" })}
  .error-text > slot {
    display: block;
    padding-block-start: var(--fieldset-gap);
  }

  [part="actions"] {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--vu-space-2);
  }
  ${collapseWhenSlotMissing("actions", '[part="actions"]')}

  @media (forced-colors: active) {
    :host(:not([variant="ghost"])) [part="base"] {
      border-color: CanvasText;
    }
  }
`;
