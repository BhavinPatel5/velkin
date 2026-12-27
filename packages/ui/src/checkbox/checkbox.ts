import { LitElement, html, nothing } from "lit";
import { property, customElement, state } from "lit/decorators.js";
import { when } from "lit/directives/when.js";
import { classMap } from "lit/directives/class-map.js";
import { FormControlBase, type FormState } from "../internals/form/form-control-base.js";
import { FieldValidationController } from "../internals/form/field-validation-controller.js";
import { requiredFieldValidator } from "../internals/form/field-validation.js";
import { renderFieldErrors, renderFieldHint } from "../internals/form/field-validation-render.js";
import { slotOrPropVisible } from "../internals/utils/slot.js";
import { VuIcon } from "../icon/icon.js";
import {
  handleCheckboxChange,
  updateCheckboxVisualState,
  type CheckboxChangeHost,
} from "./internals/checkbox-change.js";
import { checkboxStyles } from "./checkbox.style.js";
import type {
  VuCheckboxIndeterminateClick,
  VuCheckboxSize,
  VuCheckboxValueClearedDetail,
  VuCheckboxVariant,
} from "./checkbox.types.js";
import { withComponentPresets } from "../internals/controllers/preset-controller.js";

import type { VuCheckboxChangeDetail, VuCheckboxValidationErrorDetail } from "./checkbox.types.js";
export type {
  VuCheckboxChangeDetail,
  VuCheckboxIndeterminateClick,
  VuCheckboxSize,
  VuCheckboxValidationErrorDetail,
  VuCheckboxValueClearedDetail,
  VuCheckboxVariant,
};
import { playMoment } from "../internals/utils/moment.js";
import {
  isExpressiveMotion,
  readMotionDurationMs,
  readMotionEasing,
} from "../internals/utils/motion.js";
import { reflectString } from "../internals/utils/reflect-string.js";

/** Validator signature for `validations` (inherited from the form control base). */
export type { VuFormValidation } from "../internals/form/form-control-base.js";

/**
 * @element vu-checkbox
 *
 * @summary A checkbox component with label, hint, and validation.
 *
 * @status stable
 * @since 0.1.0
 *
 * @documentation https://velkinui.com/docs/components/checkbox
 * @dependency vu-icon
 *
 * @uiVModel checked vu-change detail=checked
 *
 * @slot label - Rich label markup; takes precedence over string `label` when assigned.
 * @slot icon - Leading icon or image in a card; overrides `icon`.
 * @slot hint - Optional helper copy (HTML); overrides string `hint` when assigned.
 * @slot error - Replaces the default messages while a validation fails.
 *
 * @property {string} name - Form field name for submit (`name` attr).
 * @property {string} defaultvalue - Value restored on `<form reset>` (`defaultvalue` attr).
 * @property {string} formid - External `<form>` id (`formid` attr; mapped onto the native `form` attribute).
 * @property {boolean} disabled - Non-interactive; blocks toggle (`disabled` attr).
 * @property {boolean} readonly - Focusable but cannot change checked state (`readonly` attr).
 * @property {boolean} required - Blocks valid submit when unchecked (`required` attr).
 * @property {string} requiredmessage - Custom `valueMissing` message (`requiredmessage` attr).
 * @property {string} label - Plain-text label; slotted `label` wins when assigned.
 * @property {string} hint - Helper text; `hint` slot wins when assigned.
 * @property {string} id - Native host `id` (reflects); the internal input id becomes `<id>-input`.
 * @property {string} value - Form submit token when checked (`value` attr).
 * @property {VuCheckboxVariant} variant - `plain` or `card`: a bordered card that is clickable all over. Default: `"plain"`.
 * @property {string} icon - Icon name before the label; `card` only. Default: `""`.
 * @property {string} description - Second line inside the card, under the label; `card` only (use `hint` otherwise). Default: `""`.
 * @property {VuCheckboxSize} size - Box, gap, and label scale (`sm`/`md`/`lg`). Default: `"md"`.
 * @property {VuCheckboxIndeterminateClick} indeterminateclick - First click from indeterminate (`indeterminateclick` attr). Default: `"check"`.
 * @property {string} arialabel - Accessible name when no visible label.
 * @property {boolean} defaultchecked - Restored by `reset()` / form reset (`defaultchecked` attr). Default: `false`.
 * @property {boolean} showerrors - Shows validation after first blur when `required` (`showerrors` attr). Default: `false`.
 * @property {boolean} validationactive - Drives invalid styling after activation (`validationactive` attr). Default: `false`.
 * @property {boolean} invalid - True when last validation found errors (`invalid` attr). Default: `false`.
 * @property {boolean} checked - Checked state (`checked` attr). Default: `false`.
 * @property {boolean} indeterminate - Mixed/indeterminate state (`indeterminate` attr). Default: `false`.
 *
 * @csspart field - Column that stacks the control row, optional hint, and optional error.
 * @csspart wrapper - The wrapper element for the checkbox.
 * @csspart input - The native input element used for the checkbox.
 * @csspart label - The label element for the checkbox, used for styling.
 * @csspart box - The visual box for the checkbox, which includes the checkmark and indeterminate state.
 * @csspart checkmark - The checkmark icon that appears when the checkbox is checked.
 * @csspart indeterminate-line - The line representing the indeterminate state of the checkbox.
 * @csspart icon - Leading icon of a card.
 * @csspart description - Second line of a card.
 * @csspart hint - Neutral helper text under the label (string `hint` or `hint` slot).
 * @csspart error-message - Region for `slot="error"` or stacked default validation lines.
 * @csspart error-line - One default validation string when `slot="error"` is empty.
 * @csspart text - String `label` text when the `label` slot is empty.
 *
 * @cssproperty --cb-strong - Filled checked / indeterminate surface (theme accent).
 * @cssproperty --cb-strong-fg - Mark and bar on filled surface.
 * @cssproperty --cb-strong-hover - Hover fill when checked.
 * @cssproperty --checkbox-radius - Box `border-radius` (small-box scale). Default: `var(--vu-radius-sm)`.
 * @cssproperty --selection-card-pad - Inner padding of a card.
 * @cssproperty --selection-card-radius - Corner radius of a card.
 *
 * @fires {CustomEvent<VuCheckboxChangeDetail>} vu-change - User toggle; `detail.checked` boolean; `detail.value` submit token or boolean.
 * @fires {CustomEvent<VuCheckboxValidationErrorDetail>} vu-invalid - When validation messages are recomputed while `validationActive`.
 * @fires {CustomEvent<VuCheckboxValueClearedDetail>} vu-clear - After `reset()` syncs state from `defaultChecked`.
 */
@customElement("vu-checkbox")
@withComponentPresets
export class VuCheckbox extends FormControlBase {
  private static _idCounter = 0;

  static override shadowRootOptions = {
    ...LitElement.shadowRootOptions,
    delegatesFocus: true,
  };

  static override styles = checkboxStyles;

  static dependencies: Record<string, CustomElementConstructor> = { "vu-icon": VuIcon };

  /** Plain-text label; slotted `label` wins when it has assigned content. */
  @property({ type: String }) label = "";
  /** Optional helper text; use `hint` slot for markup. Hidden when empty and no slotted hint. */
  @property({ type: String }) hint = "";
  /** Form submit token when checked; empty string yields native `on` in FormData. */
  @property(reflectString) value = "";
  /** Discrete scale for the box, gap, and label text. */
  @property({ type: String, reflect: true })
  size: VuCheckboxSize = "md";
  /** `plain`, or a bordered `card` that is clickable all over. */
  @property({ type: String }) variant: VuCheckboxVariant = "plain";
  /** Icon name before the label (`card` only). */
  @property({ type: String }) icon = "";
  /** Second line under the label (`card` only). */
  @property({ type: String }) description = "";
  /** First click from `indeterminate`: `check` (native) or `uncheck`. */
  @property({ type: String, reflect: true })
  indeterminateClick: VuCheckboxIndeterminateClick = "check";
  /** Inner input accessible name when no string or slotted label (icon-only). */
  @property({ type: String })
  override ariaLabel = "";
  /** Target checked state for `reset()` and `<form>.reset()`; reflects as `defaultchecked`. */
  @property({ type: Boolean, reflect: true })
  defaultChecked = false;
  /** When true with `required`, shows `requiredMessage` after first blur if unchecked; reflects as `showerrors`. */
  @property({ type: Boolean, reflect: true })
  showErrors = false;
  /** After first blur with `showerrors`, drives invalid styling and error text. */
  @property({ type: Boolean, reflect: true }) validationActive: boolean = false;
  /** True when the last `validateInput()` run found errors. */
  @property({ type: Boolean, reflect: true }) invalid: boolean = false;
  @state() private _checked = false;
  @state() private _indeterminate = false;
  /** Current validation messages; `vu-form` aggregates this array from registered controls. */
  @state() validationErrors: string[] = [];

  private readonly _validation = new FieldValidationController(this, "vu-cb");
  _inputElement?: HTMLInputElement;
  private readonly _generatedInputId = `vu-cb-${VuCheckbox._idCounter++}`;

  /** Inner input id: `<host id>-input` when the host has an id. */
  private get _inputId(): string {
    const id = (this.id ?? "").trim(); /* SSR shims leave native `id` undefined. */
    return id ? `${id}-input` : this._generatedInputId;
  }

  /** Initial `checked` (HTML attribute / first binding) — the native reset default. */
  private _initialChecked: boolean | null = null;

  /** Host `aria-label` names the inner control (the `ariaLabel` prop maps to `arialabel`); native `id` prefixes the inner id. */
  static override get observedAttributes(): string[] {
    return [...super.observedAttributes, "aria-label", "id"];
  }

  override attributeChangedCallback(name: string, old: string | null, value: string | null): void {
    if (name === "aria-label" || name === "id") {
      if (old !== value) this.requestUpdate();
      return;
    }
    super.attributeChangedCallback(name, old, value);
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this._initialChecked ??= this.checked;
  }

  /** Checked state; assigning true clears `indeterminate`. */
  @property({ type: Boolean, reflect: true })
  get checked() {
    return this._checked;
  }
  set checked(v: boolean) {
    const old = this._checked;
    this._checked = v;

    if (v && this.indeterminate) {
      this.indeterminate = false;
      if (this._inputElement) this._inputElement.indeterminate = false;
    }

    this.requestUpdate("checked", old);

    if (this._inputElement) {
      this._inputElement.checked = v;
      this._inputElement.indeterminate = this.indeterminate;
    }

    updateCheckboxVisualState(this);

    this.syncFormValue();
    this.syncValidity();

    if (old !== v) {
      /* Programmatic changes fire no `vu-change`; let the group refresh validity / values. */
      (typeof this.closest === "function"
        ? (this.closest("vu-checkbox-group") as
            (Element & { _onMemberCheckedChange?: () => void }) | null)
        : null
      )?._onMemberCheckedChange?.();
    }
  }

  /** Indeterminate (mixed) state; assigning true clears `checked`. */
  @property({ type: Boolean, reflect: true })
  get indeterminate() {
    return this._indeterminate;
  }
  set indeterminate(v: boolean) {
    const old = this._indeterminate;
    this._indeterminate = v;

    if (v && this.checked) this.checked = false;

    this.requestUpdate("indeterminate", old);

    if (this._inputElement) this._inputElement.indeterminate = v;

    updateCheckboxVisualState(this);

    this.syncValidity();
  }

  private get _changeHost(): CheckboxChangeHost {
    return this as CheckboxChangeHost;
  }

  protected override getFormValue(): FormState {
    if (!this.name) return null;
    if (this.disabled) return null;

    if (!this.checked) return null;

    if (this.value && this.value.trim() !== "") return this.value;

    return "on";
  }

  protected override setValueFromFormState(formState: FormState): void {
    if (formState === null) {
      this.checked = false;
      this.indeterminate = false;
      return;
    }

    if (typeof formState === "string") {
      if (this.value && this.value.trim() !== "") {
        this.checked = formState === this.value;
      } else {
        this.checked = formState === "on" || formState === "true" || formState === "1";
      }
      this.indeterminate = false;
    }
  }

  protected override getValidityAnchor(): HTMLElement | undefined {
    return (this.shadowRoot?.querySelector('input[type="checkbox"]') as HTMLElement) ?? undefined;
  }

  protected override isEmpty(): boolean {
    return !this.checked;
  }

  protected override getNativeControl(): HTMLElement | null {
    return this.shadowRoot?.querySelector('input[type="checkbox"]') as HTMLInputElement | null;
  }

  protected override onFormReset(): void {
    /* Like native: an HTML `checked` is the reset default unless `defaultchecked` says so. */
    this.checked = this.defaultChecked || !!this._initialChecked;
    this.indeterminate = false;
    this._validation.clear();
  }

  override updated(changed: Map<string, unknown>): void {
    super.updated(changed);

    if (!this._inputElement) {
      this._inputElement = this.shadowRoot?.querySelector(
        'input[type="checkbox"]',
      ) as HTMLInputElement;
    }

    if (this._inputElement) {
      this._inputElement.checked = this.checked;
      this._inputElement.indeterminate = this.indeterminate;
      /* `readonly` stays focusable (click is cancelled instead). */
      this._inputElement.disabled = this.disabled;
    }

    updateCheckboxVisualState(this);

    if (
      changed.has("checked") ||
      changed.has("name") ||
      changed.has("disabled") ||
      changed.has("readonly") ||
      changed.has("required") ||
      changed.has("value")
    ) {
      this.syncFormValue();
      this.syncValidity();
    }
  }

  /** The box dips and springs back when a person ticks it; clearing it stays quiet. */
  private _playPop(): void {
    const box = this.shadowRoot?.querySelector<HTMLElement>(".box");
    if (!box || !this.checked || !isExpressiveMotion(box)) return;
    playMoment(
      box,
      [
        { transform: "none", easing: readMotionEasing(box, "interactive") },
        { transform: "scale(0.82)", offset: 0.25, easing: readMotionEasing(box, "pop") },
        { transform: "none" },
      ],
      { durationMs: readMotionDurationMs(box, "slow") },
    );
  }

  private handleChange = (event: Event): void => {
    handleCheckboxChange(this._changeHost, event);
    this._playPop();
  };

  /** Runs `required` validation; `vu-form` calls this when aggregating field errors. */
  validateInput(): boolean {
    return this._validation.validate(this._fieldValidators(), {
      syncValidity: () => this.syncValidity(),
    });
  }

  private _fieldValidators() {
    return [requiredFieldValidator(this.required, () => !this.checked, this.requiredMessage)];
  }

  /** Sets checked to true and clears indeterminate. */
  check(): void {
    if (this.disabled || this.readonly) return;
    this.checked = true;
    this.indeterminate = false;
  }

  /** Sets checked to false and clears indeterminate. */
  uncheck(): void {
    if (this.disabled || this.readonly) return;
    this.checked = false;
    this.indeterminate = false;
  }

  /** Toggles checked and clears indeterminate. */
  toggle(): void {
    if (this.disabled || this.readonly) return;
    this.checked = !this.checked;
    this.indeterminate = false;
  }

  /** Resets to `defaultChecked`, clears validation UI, and dispatches `vu-clear`. */
  reset(): void {
    this.onFormReset();
    this.syncFormValue();
    this.syncValidity();

    const clearedDetail: VuCheckboxValueClearedDetail = {
      value: this.value,
      checked: this.checked,
    };
    this.dispatchEvent(
      new CustomEvent<VuCheckboxValueClearedDetail>("vu-clear", {
        detail: clearedDetail,
        bubbles: true,
        composed: true,
      }),
    );
  }

  private get _hasTextContent(): boolean {
    return slotOrPropVisible(this, "label", this.label);
  }

  private get _inputAriaLabel(): string | typeof nothing {
    if (this._hasTextContent) return nothing;
    const a =
      this.ariaLabel.trim() ||
      this.getAttribute("aria-label")?.trim() ||
      this.externalLabelText() ||
      "";
    return a ? a : nothing;
  }

  /** External `<label for>`: toggle like a native labelled checkbox. */
  protected override onLabelActivation(_event: MouseEvent): void {
    this._inputElement?.focus();
    this._inputElement?.click();
  }

  /** `readonly`: cancel the activation so the checked state is restored (no `change`). */
  private _onInputClick = (e: MouseEvent): void => {
    if (this.readonly && !this.disabled) e.preventDefault();
  };

  private get _ariaDescribedBy(): string | typeof nothing {
    const ids = [
      this._isCard && this.description.trim() ? `${this._inputId}-description` : "",
      this._validation.ariaDescribedBy(),
    ];
    return ids.filter(Boolean).join(" ") || nothing;
  }

  private handleBlur = (_e: FocusEvent): void => {
    this._validation.validateNow(this._fieldValidators(), {
      syncValidity: () => this.syncValidity(),
    });

    const cbx = this.shadowRoot?.querySelector(".cbx");
    cbx?.classList.remove("active");

    this.syncValidity();
  };

  private _onKeyDown = (e: KeyboardEvent): void => {
    if (this.disabled || this.readonly) return;

    /* APG checkbox: Space only. Enter is left to the form (implicit submission). */
    if (e.key === " ") {
      e.preventDefault();
      if (!e.repeat) this._inputElement?.click();
    }
  };

  private _onLabelSlotChange = (): void => {
    this.requestUpdate();
  };

  private get _isCard(): boolean {
    return this.variant === "card";
  }

  private _renderCardContent() {
    const icon = this.icon.trim();
    const description = this.description.trim();
    return html`
      <span part="icon" aria-hidden="true">
        <slot name="icon">${icon ? html`<vu-icon icon=${icon}></vu-icon>` : nothing}</slot>
      </span>
      ${when(
        description,
        () => html`
          <span part="description" class="field-hint" id="${this._inputId}-description"
            >${description}</span
          >
        `,
      )}
    `;
  }

  override render() {
    const hasText = this._hasTextContent;
    const wrapperClasses = classMap({
      "checkbox-wrapper": true,
      "no-text": !hasText,
    });
    const labelClasses = classMap({
      cbx: true,
      checked: this.checked,
      indeterminate: this.indeterminate,
    });
    const boxClasses = classMap({
      box: true,
      "box--checked": this.checked,
      "box--indeterminate": this.indeterminate,
      "box--invalid": this._validation.showError,
    });
    const boxPart =
      "box" +
      (this.checked ? " box--checked" : "") +
      (this.indeterminate ? " box--indeterminate" : "") +
      (this._validation.showError ? " box--invalid" : "");

    return html`
      <div class=${this._isCard ? "checkbox-field card" : "checkbox-field"} part="field">
        <div class=${wrapperClasses} part="wrapper">
          <input
            type="checkbox"
            id="${this._inputId}"
            class="inp-cbx"
            part="input"
            .checked="${this.checked}"
            @blur=${this.handleBlur}
            @keydown=${this._onKeyDown}
            @click=${this._onInputClick}
            .disabled="${this.disabled}"
            .value="${this.value}"
            ?required=${this.required}
            @change=${this.handleChange}
            aria-checked=${this.indeterminate ? "mixed" : this.checked}
            aria-invalid="${this._validation.showError ? "true" : "false"}"
            aria-readonly="${this.readonly}"
            aria-describedby=${this._ariaDescribedBy}
            aria-label=${this._inputAriaLabel}
          />
          <label class=${labelClasses} part="label" for="${this._inputId}">
            <span part=${boxPart} class=${boxClasses}>
              <svg viewBox="0 0 12 10" class="checkmark" part="checkmark">
                <polyline points="1.5 6 4.5 9 10.5 1" pathLength="1"></polyline>
              </svg>
              <div class="indeterminate-line" part="indeterminate-line"></div>
            </span>
            <slot name="label" @slotchange=${this._onLabelSlotChange}>
              ${
                this.label
                  ? html`<span part="text" class="checkbox-label-text">${this.label}</span>`
                  : nothing
              }
            </slot>
          </label>
          ${when(this._isCard, () => this._renderCardContent())}
        </div>
        ${when(this._validation.showHint, () =>
          renderFieldHint({
            hintId: this._validation.hintId,
            hintText: this.hint,
            hintClass: "checkbox-hint field-hint",
            hintTag: "div",
            ariaLive: "polite",
          }),
        )}
        ${when(this._validation.showError, () =>
          renderFieldErrors({
            errorId: this._validation.errorId,
            errors: this.validationErrors,
            errorMessageClass: "error-message field-error-message",
            errorLineClass: "checkbox-error-line field-error-line",
          }),
        )}
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "vu-checkbox": VuCheckbox;
  }
}
