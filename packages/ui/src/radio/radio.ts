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
import { VuIcon } from "../icon/icon.js";
import { resolveIsRtl } from "../internals/utils/dir.js";
import {
  handleRadioChange,
  radioPeers,
  uncheckRadioPeers,
  updateRadioVisualState,
  type RadioChangeHost,
} from "./internals/radio-change.js";
import { radioStyles } from "./radio.style.js";
import type { VuRadioSize, VuRadioValueClearedDetail, VuRadioVariant } from "./radio.types.js";
import { withComponentPresets } from "../internals/controllers/preset-controller.js";

import type { VuRadioChangeDetail, VuRadioValidationErrorDetail } from "./radio.types.js";
export type {
  VuRadioChangeDetail,
  VuRadioSize,
  VuRadioValidationErrorDetail,
  VuRadioValueClearedDetail,
  VuRadioVariant,
};
import { reflectString } from "../internals/utils/reflect-string.js";

/** Validator signature for `validations` (inherited from the form control base). */
export type { VuFormValidation } from "../internals/form/form-control-base.js";

/**
 * @element vu-radio
 *
 * @summary A radio component with label, hint, and validation.
 *
 * @status stable
 * @since 0.1.0
 *
 * @documentation https://velkinui.com/docs/components/radio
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
 * @property {boolean} disabled - Non-interactive; blocks selection (`disabled` attr).
 * @property {boolean} readonly - Focusable but cannot change checked state (`readonly` attr).
 * @property {boolean} required - Blocks valid submit when unchecked (`required` attr).
 * @property {string} requiredmessage - Custom `valueMissing` message (`requiredmessage` attr).
 * @property {string} label - Plain-text label; slotted `label` wins when assigned.
 * @property {string} hint - Helper text; `hint` slot wins when assigned.
 * @property {string} id - Native host `id` (reflects); the internal input id becomes `<id>-input`.
 * @property {string} value - Form submit token when checked (`value` attr).
 * @property {VuRadioVariant} variant - `plain` or `card`: a bordered card that is clickable all over. Default: `"plain"`.
 * @property {string} icon - Icon name before the label; `card` only. Default: `""`.
 * @property {string} description - Second line inside the card, under the label; `card` only (use `hint` otherwise). Default: `""`.
 * @property {VuRadioSize} size - Ring, gap, and label scale. Default: `"md"`.
 * @property {string} arialabel - Accessible name when no visible label.
 * @property {boolean} defaultchecked - Restored by `reset()` / form reset (`defaultchecked` attr). Default: `false`.
 * @property {boolean} showerrors - Shows validation after first blur when `required` (`showerrors` attr). Default: `false`.
 * @property {boolean} validationactive - Drives invalid styling after activation (`validationactive` attr). Default: `false`.
 * @property {boolean} invalid - True when last validation found errors (`invalid` attr). Default: `false`.
 * @property {boolean} checked - Checked state (`checked` attr). Default: `false`.
 *
 * @csspart field - Column that stacks the control row, optional hint, and optional error.
 * @csspart wrapper - The wrapper element for the radio.
 * @csspart input - The native input element used for the radio.
 * @csspart label - The label element for the radio.
 * @csspart ring - The visual ring for the radio.
 * @csspart icon - Leading icon of a card.
 * @csspart description - Second line of a card.
 * @csspart hint - Neutral helper text under the label.
 * @csspart error-message - Region for `slot="error"` or stacked default validation lines.
 * @csspart error-line - One default validation string when `slot="error"` is empty.
 * @csspart text - String `label` text when the `label` slot is empty.
 *
 * @cssproperty --rd-strong - Filled checked ring surface (theme accent).
 * @cssproperty --rd-strong-fg - Dot on filled ring surface.
 * @cssproperty --rd-strong-hover - Hover fill when checked.
 * @cssproperty --radio-ring - Outer ring diameter (size-scaled).
 * @cssproperty --selection-card-pad - Inner padding of a card.
 * @cssproperty --selection-card-radius - Corner radius of a card.
 *
 * @fires {CustomEvent<VuRadioChangeDetail>} vu-change - User selection; `detail.checked` and `detail.value`.
 * @fires {CustomEvent<VuRadioValidationErrorDetail>} vu-invalid - When validation messages are recomputed while `validationActive`.
 * @fires {CustomEvent<VuRadioValueClearedDetail>} vu-clear - After `reset()` syncs state from `defaultChecked`.
 *
 * @method check - Selects this radio option.
 * @method focusRadio - Focuses the underlying native radio control.
 * @method validateInput - Runs `required` validation; `vu-form` calls this when aggregating field errors.
 * @method reset - Resets to `defaultChecked`, clears validation UI, and dispatches `vu-clear`.
 */
@customElement("vu-radio")
@withComponentPresets
export class VuRadio extends FormControlBase {
  private static _idCounter = 0;

  static override shadowRootOptions = {
    ...LitElement.shadowRootOptions,
    delegatesFocus: true,
  };

  static override styles = radioStyles;

  static dependencies: Record<string, CustomElementConstructor> = { "vu-icon": VuIcon };

  /** Plain-text label; slotted `label` wins when it has assigned content. */
  @property({ type: String }) label = "";
  /** Optional helper text; use `hint` slot for markup. Hidden when empty and no slotted hint. */
  @property({ type: String }) hint = "";
  /** Form submit token when checked. */
  @property(reflectString) value = "";
  /** Discrete scale for the ring, gap, label text. */
  @property({ type: String, reflect: true })
  size: VuRadioSize = "md";
  /** `plain`, or a bordered `card` that is clickable all over. */
  @property({ type: String }) variant: VuRadioVariant = "plain";
  /** Icon name before the label (`card` only). */
  @property({ type: String }) icon = "";
  /** Second line under the label (`card` only). */
  @property({ type: String }) description = "";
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

  private readonly _validation = new FieldValidationController(this, "vu-rd");
  _inputElement?: HTMLInputElement;
  private readonly _generatedInputId = `vu-rd-${VuRadio._idCounter++}`;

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
    if (v && !old) uncheckRadioPeers(this);
    this._checked = v;
    this.requestUpdate("checked", old);

    if (this._inputElement) this._inputElement.checked = v;

    updateRadioVisualState(this);
    this.syncFormValue();
    this.syncValidity();

    if (old !== v) {
      /* Group-level `required` and the roving tab stop depend on every peer. */
      for (const peer of radioPeers<VuRadio>(this)) {
        /* Peers may not be upgraded yet (template clone / parser). */
        if (!(peer instanceof VuRadio)) continue;
        peer.syncValidity();
        peer._syncRovingTabIndex();
      }
      this._syncRovingTabIndex();
    }

    if (old !== v) {
      /* Programmatic changes fire no `vu-change`; let the group refresh validity / values. */
      (typeof this.closest === "function"
        ? (this.closest("vu-radio-group") as
            (Element & { _onMemberCheckedChange?: () => void }) | null)
        : null
      )?._onMemberCheckedChange?.();
    }
  }

  private get _changeHost(): RadioChangeHost {
    return this as RadioChangeHost;
  }

  uncheckPeers(): void {
    uncheckRadioPeers(this);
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
    return (this.shadowRoot?.querySelector('input[type="radio"]') as HTMLElement) ?? undefined;
  }

  /** Like native radios, `required` is satisfied when any radio in the group is checked. */
  protected override isEmpty(): boolean {
    if (this.checked) return false;
    return !radioPeers<VuRadio>(this).some((peer) => peer.checked);
  }

  /** APG roving tab stop: the checked radio, else the first enabled radio of the group. */
  private _isTabStop(): boolean {
    if (this.disabled) return false;
    if (this.checked) return true;
    const group = [this, ...radioPeers<VuRadio>(this)].filter(
      (r) => r instanceof VuRadio && !r.disabled,
    );
    if (group.some((r) => r.checked)) return false;
    group.sort((a, b) =>
      a === b ? 0 : a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1,
    );
    return group[0] === this;
  }

  /** @internal Updates the inner input tabindex (plain DOM write — no re-render). */
  _syncRovingTabIndex(): void {
    if (!this._inputElement) return;
    this._inputElement.tabIndex = this._isTabStop() ? 0 : -1;
  }

  protected override getNativeControl(): HTMLElement | null {
    return this.shadowRoot?.querySelector('input[type="radio"]') as HTMLInputElement | null;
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
        'input[type="radio"]',
      ) as HTMLInputElement;
    }

    if (this._inputElement) {
      this._inputElement.checked = this.checked;
      /* `readonly` stays focusable (click is cancelled instead). */
      this._inputElement.disabled = this.disabled;
    }

    updateRadioVisualState(this);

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

    this._syncRovingTabIndex();
    if (changed.has("disabled") || changed.has("readonly") || changed.has("name")) {
      for (const peer of radioPeers<VuRadio>(this)) {
        if (peer instanceof VuRadio) peer._syncRovingTabIndex();
      }
    }
  }

  private handleChange = (event: Event): void => {
    handleRadioChange(this._changeHost, event);
  };

  /** Runs `required` validation; `vu-form` calls this when aggregating field errors. */
  validateInput(): boolean {
    return this._validation.validate(this._fieldValidators(), {
      syncValidity: () => this.syncValidity(),
    });
  }

  private _fieldValidators() {
    return [requiredFieldValidator(this.required, () => this.isEmpty(), this.requiredMessage)];
  }

  /** Selects this radio option. */
  check(): void {
    if (this.disabled || this.readonly) return;
    this.checked = true;
  }

  /** Focuses the underlying native radio control. */
  focusRadio(): void {
    this._inputElement?.focus();
  }

  /** Resets to `defaultChecked`, clears validation UI, and dispatches `vu-clear`. */
  reset(): void {
    this.onFormReset();
    this.syncFormValue();
    this.syncValidity();

    const clearedDetail: VuRadioValueClearedDetail = {
      value: this.value,
      checked: this.checked,
    };
    this.dispatchEvent(
      new CustomEvent<VuRadioValueClearedDetail>("vu-clear", {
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

  /** External `<label for>`: select like a native labelled radio. */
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
    this.syncValidity();
  };

  private _onKeyDown = (e: KeyboardEvent): void => {
    if (this.disabled) return;
    if (e.key === " " || e.key === "Enter") {
      if (this.readonly) return;
      e.preventDefault();
      this._inputElement?.click();
      return;
    }
    this._onArrowKey(e);
  };

  /**
   * APG radio group: arrows move focus to the next / previous enabled radio of the
   * group (members of `vu-radio-group`, else same-`name` radios) and select it,
   * wrapping at the ends. Left/Right follow the reading direction.
   */
  private _onArrowKey(e: KeyboardEvent): void {
    let delta: 1 | -1;
    const rtl = resolveIsRtl(this);
    if (e.key === "ArrowDown") delta = 1;
    else if (e.key === "ArrowUp") delta = -1;
    else if (e.key === "ArrowRight") delta = rtl ? -1 : 1;
    else if (e.key === "ArrowLeft") delta = rtl ? 1 : -1;
    else return;

    /* Readonly radios take focus but never change selection (see `_selectFromKeyboard`). */
    const group = [this, ...radioPeers<VuRadio>(this)]
      .filter((r) => r === this || (r instanceof VuRadio && !r.disabled))
      .sort((a, b) =>
        a === b ? 0 : a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1,
      );
    if (group.length < 2) return;
    e.preventDefault();
    const index = group.indexOf(this);
    const next = group[(index + delta + group.length) % group.length];
    next.focusRadio();
    /* Moving off a readonly checked radio would uncheck it — focus only. */
    if (!(this.readonly && this.checked)) next._selectFromKeyboard();
  }

  /** @internal Arrow-key selection: same path as a user click (fires `vu-change`). */
  _selectFromKeyboard(): void {
    if (this.checked || this.disabled || this.readonly) return;
    this._inputElement?.click();
  }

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
      "radio-wrapper": true,
      "no-text": !hasText,
    });
    const labelClasses = classMap({
      rdx: true,
      checked: this.checked,
    });
    const ringClasses = classMap({
      ring: true,
      "ring--checked": this.checked,
      "ring--invalid": this._validation.showError,
    });
    const ringPart =
      "ring" +
      (this.checked ? " ring--checked" : "") +
      (this._validation.showError ? " ring--invalid" : "");

    return html`
      <div class=${this._isCard ? "radio-field card" : "radio-field"} part="field">
        <div class=${wrapperClasses} part="wrapper">
          <input
            type="radio"
            id="${this._inputId}"
            class="inp-rdx"
            part="input"
            .checked="${this.checked}"
            .value="${this.value}"
            @blur=${this.handleBlur}
            @keydown=${this._onKeyDown}
            @click=${this._onInputClick}
            .disabled="${this.disabled}"
            ?required=${this.required}
            @change=${this.handleChange}
            aria-checked=${this.checked ? "true" : "false"}
            aria-invalid="${this._validation.showError ? "true" : "false"}"
            aria-describedby=${this._ariaDescribedBy}
            aria-label=${this._inputAriaLabel}
          />
          <label class=${labelClasses} part="label" for="${this._inputId}">
            <span part=${ringPart} class=${ringClasses}></span>
            <slot name="label">
              ${
                this.label
                  ? html`<span part="text" class="radio-label-text">${this.label}</span>`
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
            hintClass: "radio-hint field-hint",
            hintTag: "div",
            ariaLive: "polite",
          }),
        )}
        ${when(this._validation.showError, () =>
          renderFieldErrors({
            errorId: this._validation.errorId,
            errors: this.validationErrors,
            errorMessageClass: "error-message field-error-message",
            errorLineClass: "radio-error-line field-error-line",
          }),
        )}
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "vu-radio": VuRadio;
  }
}
