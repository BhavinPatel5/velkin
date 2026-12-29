import { css } from "lit";

/**
 * Shared hint + error typography for form field components (counter, checkbox, input-like).
 *
 * Owns the **single** invalid focus ring: the theme `--vu-focus-ring` geometry in the danger
 * colour; `fieldChromeVariantStyles` does not redefine it.
 * Error lines carry a leading error badge so invalid never relies on colour alone (rule 20).
 */
export const fieldValidationStyles = css`
  :host {
    --fc-interaction-color: var(--vu-color-accent);
    --field-error-fg: var(--vu-color-danger-text);
    --field-error-icon-size: calc(1em + var(--vu-space-half));
    --field-invalid-focus-ring:
      0 0 0 2px var(--vu-color-background), 0 0 0 4px var(--vu-color-danger);
  }

  :host([validationactive][showerrors]:is(:invalid, [invalid])) {
    --fc-interaction-color: var(--vu-color-danger);
    --vu-focus-ring: var(--field-invalid-focus-ring);
    --field-shell-ring-color: var(--vu-color-danger);
  }

  :host([validationactive][showerrors]:is(:invalid, [invalid])) .input-label,
  :host([validationactive][showerrors]:is(:invalid, [invalid])) .combobox-label,
  :host([validationactive][showerrors]:is(:invalid, [invalid])) .counter-label,
  :host([validationactive][showerrors]:is(:invalid, [invalid])) .date-field-label,
  :host([validationactive][showerrors]:is(:invalid, [invalid])) .date-picker-label,
  :host([validationactive][showerrors]:is(:invalid, [invalid])) .otp-label,
  :host([validationactive][showerrors]:is(:invalid, [invalid])) .serial-label,
  :host([validationactive][showerrors]:is(:invalid, [invalid])) .te-label,
  :host([validationactive][showerrors]:is(:invalid, [invalid])) .slider-label,
  :host([validationactive][showerrors]:is(:invalid, [invalid])) .range-label,
  :host([validationactive][showerrors]:is(:invalid, [invalid])) .checkbox-label-text,
  :host([validationactive][showerrors]:is(:invalid, [invalid])) .switch-label-text,
  :host([validationactive][showerrors]:is(:invalid, [invalid])) .radio-label-text,
  :host([validationactive][showerrors]:is(:invalid, [invalid])) .cbg-label-text,
  :host([validationactive][showerrors]:is(:invalid, [invalid])) .rbg-label-text {
    color: var(--field-error-fg);
  }

  /* Disabled Role E fields dim the shell (fieldShell); the label follows it so the field reads
     as one unit. The host itself is never dimmed or made inert (rule 20). */
  :host([disabled])
    :is(
      .input-label,
      .combobox-label,
      .counter-label,
      .date-field-label,
      .date-picker-label,
      .otp-label,
      .serial-label,
      .te-label
    ) {
    opacity: var(--vu-opacity-disabled-control);
  }

  /* Direction from the hint's own text (an English hint in an RTL form keeps its period at the
     end), aligned with the layout (natural alignment). Plaintext would align each
     paragraph by its own direction, so the alignment is set from the host's direction. */
  .field-hint {
    font-size: var(--vu-font-size-xs);
    line-height: var(--vu-line-height-normal);
    color: var(--vu-color-muted);
    margin: 0;
    font-family: var(--vu-font-sans);
    unicode-bidi: plaintext;
    text-align: left;
  }
  :host(:dir(rtl)) .field-hint {
    text-align: right;
  }

  .field-error-message {
    font-size: var(--vu-font-size-xs);
    line-height: var(--vu-line-height-normal);
    color: var(--field-error-fg);
    margin: 0;
    font-family: var(--vu-font-sans);
  }

  /* Colour + icon + text: every default error line leads with an error badge. */
  .field-error-line {
    display: flex;
    align-items: flex-start;
    gap: var(--vu-space-1);
  }

  .field-error-line::before {
    content: "!";
    /* Decorative: the message text already names the error for assistive tech. */
    content: "!" / "";
    flex: none;
    display: inline-grid;
    place-content: center;
    box-sizing: border-box;
    inline-size: var(--field-error-icon-size);
    block-size: var(--field-error-icon-size);
    /* The font stays the message's own: 1em and 1lh then give the box that sits level with the
       first line, whatever size a field uses. */
    margin-block: calc((1lh - var(--field-error-icon-size)) / 2);
    border-radius: var(--vu-radius-full);
    background: var(--field-error-fg);
    color: var(--vu-color-background);
    font-family: var(--vu-font-sans);
    font-weight: var(--vu-font-weight-bold);
  }

  /* Same bidi rule as the hint: an English message in an RTL page keeps its full stop at the end. */
  .field-error-text {
    min-inline-size: 0;
    unicode-bidi: plaintext;
  }

  .field-error-line + .field-error-line {
    margin-block-start: var(--vu-space-half);
  }

  :host([compact]) .field-hint,
  :host([compact]) .field-error-message {
    margin-block-start: var(--vu-space-half);
  }

  @media (forced-colors: active) {
    .field-error-line::before {
      forced-color-adjust: none;
      background: CanvasText;
      color: Canvas;
    }
  }
`;
