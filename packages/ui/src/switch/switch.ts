import { LitElement, html, nothing } from "lit";
import { property, customElement, state } from "lit/decorators.js";
import { when } from "lit/directives/when.js";
import { classMap } from "lit/directives/class-map.js";
import { FormControlBase, type FormState } from "../internals/form/form-control-base.js";
import { FieldValidationController } from "../internals/form/field-validation-controller.js";
import { requiredFieldValidator } from "../internals/form/field-validation.js";
import {
  renderFieldErrors,
  renderFieldHint,
} from "../internals/form/field-validation-render.js";
import { slotOrPropVisible } from "../internals/utils/slot.js";
import {
  handleSwitchChange,
  updateSwitchVisualState,
  type SwitchChangeHost,
} from "./internals/switch-change.js";
import { switchStyles } from "./switch.style.js";
import type { VuSwitchSize, VuSwitchValueClearedDetail } from "./switch.types.js";
import { withComponentPresets } from "../internals/controllers/preset-controller.js";

import type { VuSwitchChangeDetail, VuSwitchValidationErrorDetail } from "./switch.types.js";
export type {
  VuSwitchChangeDetail,
  VuSwitchSize,
  VuSwitchValidationErrorDetail,
  VuSwitchValueClearedDetail,
};
import { reflectString } from "../internals/utils/reflect-string.js";

/** Validator signature for `validations` (inherited from the form control base). */
export type { VuFormValidation } from "../internals/form/form-control-base.js";

/**
 * @element vu-switch
 *
 * @summary A toggle switch component with label, hint, and validation.
 *
 * @status stable
 * @since 0.1.0
 *
 * @documentation https://velkinui.com/docs/components/switch
 *
 * @uiVModel checked vu-change detail=checked
 *
 * @slot label - Rich label markup; takes precedence over string `label` when assigned.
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
 * @property {VuSwitchSize} size - Track, gap, and label scale. Default: `"md"`.
 * @property {string} arialabel - Accessible name when no visible label.
 * @property {boolean} defaultchecked - Restored by `reset()` / form reset (`defaultchecked` attr). Default: `false`.
 * @property {boolean} showerrors - Shows validation after first blur when `required` (`showerrors` attr). Default: `false`.
 * @property {boolean} validationactive - Drives invalid styling after activation (`validationactive` attr). Default: `false`.
 * @property {boolean} invalid - True when last validation found errors (`invalid` attr). Default: `false`.
 * @property {boolean} checked - Checked state (`checked` attr). Default: `false`.
 *
 * @csspart field - Column that stacks the control row, optional hint, and optional error.
 * @csspart wrapper - Row wrapper around the input and label.
 * @csspart input - The native checkbox input used as the switch control (`role="switch"`).
 * @csspart label - The label element for the switch row.
 * @csspart track - The rounded track behind the thumb.
 * @csspart thumb - The sliding thumb on the track.
 * @csspart hint - Neutral helper text under the label (string `hint` or `hint` slot).
 * @csspart error-message - Region for `slot="error"` or stacked default validation lines.
 * @csspart error-line - One default validation string when `slot="error"` is empty.
 * @csspart text - String `label` text when the `label` slot is empty.
 *
 * @cssproperty --sw-strong - Filled checked track surface. Default: `var(--vu-color-success)` (system green).
 * @cssproperty --sw-strong-hover - Hover fill when checked.
 * @cssproperty --switch-track-w - Track inline size (size-scaled).
 *
 * @fires {CustomEvent<VuSwitchChangeDetail>} vu-change - User toggle; `detail.checked` boolean; `detail.value` submit token or boolean.
 * @fires {CustomEvent<VuSwitchValidationErrorDetail>} vu-invalid - When validation messages are recomputed while `validationActive`.
 * @fires {CustomEvent<VuSwitchValueClearedDetail>} vu-clear - After `reset()` syncs state from `defaultChecked`.
 *
 * @method check - Sets checked to true.
 * @method uncheck - Sets checked to false.
 * @method toggle - Flips checked state (programmatic: no `vu-change`, like `check()` / `uncheck()`).
 * @method validateInput - Runs `required` validation; `vu-form` calls this when aggregating field errors.
 * @method reset - Resets to `defaultChecked`, clears validation UI, and dispatches `vu-clear`.
 */
@customElement("vu-switch")
@withComponentPresets
export class VuSwitch extends FormControlBase {
  private static _idCounter = 0;

  static override shadowRootOptions = {
    ...LitElement.shadowRootOptions,
    delegatesFocus: true,
  };

  static override styles = switchStyles;

  /** Plain-text label; slotted `label` wins when it has assigned content. */
  @property({ type: String }) label = "";
  /** Optional helper text; use `hint` slot for markup. Hidden when empty and no slotted hint. */
  @property({ type: String }) hint = "";
  /** Form submit token when checked; empty string yields native `on` in FormData. */
  @property(reflectString) value = "";
  /** Discrete scale for the track, gap, and label text. */
  @property({ type: String, reflect: true })
  size: VuSwitchSize = "md";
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
  /** Current validation messages; `vu-form` aggregates this array from registered controls. */
  @state() validationErrors: string[] = [];

  private readonly _validation = new FieldValidationController(this, "vu-sw");
  _inputElement?: HTMLInputElement;
  private readonly _generatedInputId = `vu-sw-${VuSwitch._idCounter++}`;

  /** Inner input id: `<host id>-input` when the host has an id. */
  private get _inputId(): string {
    const id = (this.id ?? "").trim(); /* SSR shims leave native `id` undefined. */
    return id ? `${id}-input` : this._generatedInputId;
  }

  /** Initial `checked` (HTML attribute / first binding) — the native reset default. */
  private _initialChecked: boolean | null = null;

  /** Host `aria-label` names the inner control (the `ariaLabel` prop maps to `arialabel`). */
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

  /** Checked state. */
  @property({ type: Boolean, reflect: true })
  get checked() {
    return this._checked;
  }
  set checked(v: boolean) {
    const old = this._checked;
    this._checked = v;
    this.requestUpdate("checked", old);

    if (this._inputElement) this._inputElement.checked = v;

    updateSwitchVisualState(this);
    this.syncFormValue();
    this.syncValidity();
  }

  private get _changeHost(): SwitchChangeHost {
    return this as SwitchChangeHost;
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
      return;
    }
    if (typeof formState === "string") {
      this.checked = formState === this.value || (formState === "on" && this.value === "");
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
      /* `readonly` stays focusable (click is cancelled instead). */
      this._inputElement.disabled = this.disabled;
    }

    updateSwitchVisualState(this);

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

  private handleChange = (event: Event): void => {
    handleSwitchChange(this._changeHost, event);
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

  /** Sets checked to true. */
  check(): void {
    if (this.disabled || this.readonly) return;
    this.checked = true;
  }

  /** Sets checked to false. */
  uncheck(): void {
    if (this.disabled || this.readonly) return;
    this.checked = false;
  }

  /** Flips checked state. Programmatic, like `check()` / `uncheck()`: no `vu-change`. */
  toggle(): void {
    if (this.disabled || this.readonly) return;
    this.checked = !this.checked;
  }

  /** Resets to `defaultChecked`, clears validation UI, and dispatches `vu-clear`. */
  reset(): void {
    this.onFormReset();
    this.syncFormValue();
    this.syncValidity();

    const clearedDetail: VuSwitchValueClearedDetail = {
      value: this.value,
      checked: this.checked,
    };
    this.dispatchEvent(
      new CustomEvent<VuSwitchValueClearedDetail>("vu-clear", {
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

  /** External `<label for>`: toggle like a native labelled switch. */
  protected override onLabelActivation(_event: MouseEvent): void {
    this._inputElement?.focus();
    this._inputElement?.click();
  }

  /** `readonly`: cancel the activation so the checked state is restored (no `change`). */
  private _onInputClick = (e: MouseEvent): void => {
    if (this.readonly && !this.disabled) e.preventDefault();
  };

  private get _ariaDescribedBy(): string | typeof nothing {
    const ids = this._validation.ariaDescribedBy();
    return ids ? ids : nothing;
  }

  private handleBlur = (_e: FocusEvent): void => {
    this._validation.validateNow(this._fieldValidators(), {
      syncValidity: () => this.syncValidity(),
    });
    this.syncValidity();
  };

  private _onKeyDown = (e: KeyboardEvent): void => {
    if (this.disabled || this.readonly) return;
    if (e.key === " " || e.key === "Enter") {
      e.preventDefault();
      if (!e.repeat) this._inputElement?.click();
    }
  };

  override render() {
    const hasText = this._hasTextContent;
    const wrapperClasses = classMap({
      "switch-wrapper": true,
      "no-text": !hasText,
    });
    const labelClasses = classMap({
      swx: true,
      checked: this.checked,
    });
    const trackClasses = classMap({
      track: true,
      "track--invalid": this._validation.showError,
    });
    const trackPart = "track" + (this._validation.showError ? " track--invalid" : "");

    return html`
      <div class="switch-field" part="field">
        <div class=${wrapperClasses} part="wrapper">
          <input
            type="checkbox"
            role="switch"
            id="${this._inputId}"
            class="inp-swx"
            part="input"
            .checked="${this.checked}"
            @blur=${this.handleBlur}
            @keydown=${this._onKeyDown}
            @click=${this._onInputClick}
            .disabled="${this.disabled}"
            aria-readonly=${this.readonly ? "true" : nothing}
            .value="${this.value}"
            ?required=${this.required}
            @change=${this.handleChange}
            aria-checked=${this.checked ? "true" : "false"}
            aria-invalid="${this._validation.showError ? "true" : "false"}"
            aria-describedby=${this._ariaDescribedBy}
            aria-label=${this._inputAriaLabel}
          />
          <label class=${labelClasses} part="label" for="${this._inputId}">
            <span part=${trackPart} class=${trackClasses}>
              <span class="thumb" part="thumb"></span>
            </span>
            <slot name="label">
              ${
                this.label
                  ? html`<span part="text" class="switch-label-text">${this.label}</span>`
                  : nothing
              }
            </slot>
          </label>
        </div>
        ${when(this._validation.showHint, () =>
          renderFieldHint({
            hintId: this._validation.hintId,
            hintText: this.hint,
            hintClass: "switch-hint field-hint",
            hintTag: "div",
            ariaLive: "polite",
          }),
        )}
        ${when(this._validation.showError, () =>
          renderFieldErrors({
            errorId: this._validation.errorId,
            errors: this.validationErrors,
            errorMessageClass: "error-message field-error-message",
            errorLineClass: "switch-error-line field-error-line",
          }),
        )}
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "vu-switch": VuSwitch;
  }
}
