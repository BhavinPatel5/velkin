import { html, nothing, type PropertyValues } from "lit";
import { localized } from "@lit/localize";
import { customElement, property, query, state } from "lit/decorators.js";
import { classMap } from "lit/directives/class-map.js";
import { live } from "lit/directives/live.js";
import { styleMap } from "lit/directives/style-map.js";
import { when } from "lit/directives/when.js";
import { FormControlBase, type FormState } from "../internals/form/form-control-base.js";
import { FieldValidationController } from "../internals/form/field-validation-controller.js";
import {
  customFieldValidator,
  requiredFieldValidator,
} from "../internals/form/field-validation.js";
import {
  renderFieldErrors,
  renderFieldHint,
} from "../internals/form/field-validation-render.js";
import { unshadowFormControlFields } from "../internals/form/unshadow-fields.js";
import { withComponentPresets } from "../internals/controllers/preset-controller.js";
import { rgbToHexA } from "../internals/utils/color-conversion.js";
import { isComposingKey } from "../internals/utils/composition.js";
import { msg } from "../internals/utils/localize.js";
import { slotOrPropVisible } from "../internals/utils/slot.js";
import { submitOnEnter } from "../input/internals/input-implicit-submit.js";
import { colorFieldStyles } from "./color-field.style.js";
import type {
  VuColorFieldChangeDetail,
  VuColorFieldChannel,
  VuColorFieldFormat,
  VuColorFieldSize,
} from "./color-field.types.js";
import {
  CHANNELS,
  formatFieldColor,
  parseChannelText,
  parseFieldColor,
  readChannel,
  writeChannel,
  type EditableChannel,
  type FieldColor,
} from "./internals/color-field-value.js";

export type {
  VuColorFieldChangeDetail,
  VuColorFieldChannel,
  VuColorFieldFormat,
  VuColorFieldInvalidDetail,
  VuColorFieldSize,
} from "./color-field.types.js";

/** Validator signature for `validations` (inherited from the form control base). */
export type { VuFormValidation } from "../internals/form/form-control-base.js";

/**
 * @element vu-color-field
 *
 * @summary A color field component with typed colors, a swatch, and single-channel editing.
 *
 * @status experimental
 * @since 0.1.0
 *
 * @documentation https://velkinui.com/docs/components/color-field
 *
 * @uiVModel value vu-change detail=value
 *
 * @slot label - Rich label; wins over the string `label`.
 * @slot hint - Rich helper text; wins over the string `hint`.
 * @slot error - Replaces the default validation messages.
 *
 * @property {string} value - The color. Set any CSS color; edits write it in `format`. Text that is not a color leaves the last value in place and marks the field invalid. Default: `""`.
 * @property {VuColorFieldFormat} format - How the color is written: `hex`, `rgb` or `hsl`. Default: `"hex"`.
 * @property {VuColorFieldChannel} channel - Edits one part of the color as a number (hue 0 to 360, red, green and blue 0 to 255, the others 0 to 100). `value` stays the whole color, so fields can share it. Default: `""`.
 * @property {VuColorFieldSize} size - Field scale. Default: `"md"`.
 * @property {boolean} block - Stretches the field to the container width. Default: `false`.
 * @property {string} placeholder - Text shown while the field is empty. Default: `""`.
 * @property {string} label - Plain label. Default: `""`.
 * @property {string} hint - Plain helper text. Default: `""`.
 * @property {string} ariaLabel - Accessible name when there is no visible label.
 * @property {string} name - Form field name. Default: `""`.
 * @property {string} defaultValue - Value restored by a form reset. HTML attribute is `defaultvalue`.
 * @property {string | null} formId - ID of an external `<form>`; HTML attribute is `formid`. Default: `null`.
 * @property {boolean} required - Needs a color before the form can submit. Default: `false`.
 * @property {string} requiredMessage - Message when `required` fails.
 * @property {boolean} disabled - Non-interactive state. Default: `false`.
 * @property {boolean} readonly - Focusable and submitted, not editable. Default: `false`.
 * @property {VuFormValidation[]} validations - Custom validators; each gets the value.
 * @property {boolean} showErrors - Renders `required` and custom errors below the field. The "not a color" message always shows. Default: `false`.
 * @property {boolean} validationActive - Shows validation after activation. Default: `false`.
 * @property {boolean} invalid - Reflects the last validation run. Default: `false`.
 *
 * @csspart field - Column with the label, the field, the hint and the error.
 * @csspart label - The label.
 * @csspart container - The field box.
 * @csspart swatch - Preview of the color (not shown with `channel`).
 * @csspart input - The text input.
 * @csspart unit - `%` or `°` after a channel number.
 * @csspart hint - Helper text region.
 * @csspart error-message - Validation error region.
 * @csspart error-line - One validation message.
 *
 * @cssproperty --color-field-swatch-size - Edge of the swatch. Default: `1.25rem` (`1rem` / `1.5rem` for `sm` / `lg`).
 * @cssproperty --color-field-swatch-radius - Corner radius of the swatch. Default: `--vu-radius-xs`.
 *
 * @fires {CustomEvent<VuColorFieldChangeDetail>} vu-input - Fired on each edit that gives a new color.
 * @fires {CustomEvent<VuColorFieldChangeDetail>} vu-change - Fired when an edit is committed: Enter, leaving the field, or a step in a channel field.
 * @fires {CustomEvent<VuColorFieldInvalidDetail>} vu-invalid - Fired when validation messages are recomputed.
 *
 * @method clear Empties the field, also text that is no color; fires no event.
 * @method validateInput Runs the validators; true when the field is valid.
 */
@customElement("vu-color-field")
@localized()
@withComponentPresets
export class VuColorField extends FormControlBase {
  private static _idCounter = 0;

  static override styles = colorFieldStyles;

  static override shadowRootOptions = {
    ...FormControlBase.shadowRootOptions,
    delegatesFocus: true,
  };

  /** The color; any CSS color in, `format` out. */
  @property({ type: String }) value = "";
  /** How the color is written. */
  @property({ type: String, reflect: true }) format: VuColorFieldFormat = "hex";
  /** Edits one part of the color as a number; empty edits the whole color. */
  @property({
    reflect: true,
    converter: {
      fromAttribute: (raw: string | null) => (raw ?? "") as VuColorFieldChannel,
      toAttribute: (channel: VuColorFieldChannel) => channel || null,
    },
  })
  channel: VuColorFieldChannel = "";
  /** Field scale. */
  @property({ type: String, reflect: true }) size: VuColorFieldSize = "md";
  /** Stretches the field to the container width. */
  @property({ type: Boolean, reflect: true }) block = false;
  /** Text shown while the field is empty. */
  @property({ type: String }) placeholder = "";
  /** Plain label; slotted `label` wins when it has assigned content. */
  @property({ type: String }) label = "";
  /** Plain helper text; slotted `hint` wins when it has assigned content. */
  @property({ type: String }) hint = "";
  /** Accessible name when there is no visible label. */
  @property({ type: String }) override ariaLabel = "";
  /** Shows required and custom errors below the field after activation. */
  @property({ type: Boolean, reflect: true }) showErrors = false;
  /** Drives invalid styling after activation. */
  @property({ type: Boolean, reflect: true }) validationActive = false;
  /** True when the last validation run found errors. */
  @property({ type: Boolean, reflect: true }) invalid = false;

  @state() validationErrors: string[] = [];
  /** Text being typed; `null` shows the value. */
  @state() private _draft: string | null = null;
  /** The committed text is not a color. */
  @state() private _bad = false;

  @query("input") private _input!: HTMLInputElement | null;

  private readonly _id = `vu-color-field-${VuColorField._idCounter++}`;
  private readonly _validation = new FieldValidationController(this, "vu-color-field");
  private _color: FieldColor | null = null;
  /** Last value this field wrote: it matches `_color`, which holds more precision than the text. */
  private _ownValue = "";
  /** Value at the last `vu-change`, so a commit without an edit stays silent. */
  private _committed = "";

  /** Host `aria-label` names the input (the `ariaLabel` prop maps to `arialabel`). */
  static override get observedAttributes(): string[] {
    return [...super.observedAttributes, "aria-label"];
  }

  constructor() {
    super();
    unshadowFormControlFields(this);
  }

  private get _channel(): EditableChannel | null {
    return Object.hasOwn(CHANNELS, this.channel) ? (this.channel as EditableChannel) : null;
  }

  private get _hasLabel(): boolean {
    return slotOrPropVisible(this, "label", this.label);
  }

  /** The value as text, without a draft. */
  private get _valueText(): string {
    if (!this._color) return this.value;
    const channel = this._channel;
    return channel
      ? String(readChannel(this._color, channel))
      : formatFieldColor(this._color, this.format);
  }

  private get _badMessage(): string {
    if (this._channel) {
      return msg("Enter a number.", { desc: "vu-color-field: the typed channel is not a number" });
    }
    return msg("Enter a color, for example #3366ff.", {
      desc: "vu-color-field: the typed text is not a color",
    });
  }

  private _channelName(channel: EditableChannel): string {
    switch (channel) {
      case "hue":
        return msg("Hue", { desc: "Accessible name for the hue slider." });
      case "saturation":
        return msg("Saturation", { desc: "Accessible name for the saturation slider." });
      case "lightness":
        return msg("Lightness", { desc: "Accessible name for the lightness slider." });
      case "red":
        return msg("Red", { desc: "Accessible name for the red channel slider." });
      case "green":
        return msg("Green", { desc: "Accessible name for the green channel slider." });
      case "blue":
        return msg("Blue", { desc: "Accessible name for the blue channel slider." });
      case "alpha":
        return msg("Alpha", { desc: "Accessible name for the alpha slider." });
    }
  }

  /** Name for assistive tech when no label is visible. */
  private get _name(): string {
    const own =
      this.ariaLabel.trim() || this.getAttribute("aria-label")?.trim() || this.externalLabelText();
    if (own) return own;
    return this._channel
      ? this._channelName(this._channel)
      : msg("Color", { desc: "Accessible name for a color control." });
  }

  override attributeChangedCallback(name: string, old: string | null, value: string | null): void {
    super.attributeChangedCallback(name, old, value);
    if (name === "aria-label" && old !== value) this.requestUpdate();
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.addEventListener("invalid", this._onInvalid);
    this.captureDefaultValue(this.value);
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.removeEventListener("invalid", this._onInvalid);
  }

  override willUpdate(changed: PropertyValues<this>): void {
    super.willUpdate(changed);
    if (changed.has("value") && this.value !== this._ownValue) {
      this.value ??= "";
      this._color = parseFieldColor(this.value, this.renderRoot as ParentNode, this._color?.hsl);
      this._ownValue = this.value;
      this._committed = this.value;
      this._draft = null;
      this._bad = false;
    }
  }

  override updated(changed: PropertyValues<this>): void {
    if (
      changed.has("value") ||
      changed.has("format") ||
      changed.has("disabled") ||
      changed.has("readonly") ||
      changed.has("required") ||
      changed.has("requiredMessage") ||
      changed.has("name")
    ) {
      this.syncFormValue();
      this.syncValidity();
    }
  }

  /** Runs validators; `vu-form` aggregates `validationErrors`. */
  validateInput(): boolean {
    return this._validation.validate(this._validators(), {
      syncValidity: () => this.syncValidity(),
    });
  }

  private _validators() {
    return [
      requiredFieldValidator(this.required, () => this.isEmpty(), this.requiredMessage),
      customFieldValidator(() => this.validateForForm()),
    ];
  }

  private _validateNow(): void {
    this._validation.validateNow(this._validators(), { syncValidity: () => this.syncValidity() });
  }

  /** A blocked native submit (or `checkValidity()`) reports here. */
  private _onInvalid = (): void => this._validateNow();

  protected override getFormValue(): FormState {
    return this._color ? formatFieldColor(this._color, this.format) : "";
  }

  protected override setValueFromFormState(formState: FormState): void {
    this.value = typeof formState === "string" ? formState : "";
    this._draft = null;
    this._bad = false;
  }

  protected override getValidityAnchor(): HTMLElement | undefined {
    return this._input ?? undefined;
  }

  protected override getNativeControl(): HTMLElement | null {
    return this._input;
  }

  protected override getValidationValue(): string {
    return this.getFormValue() as string;
  }

  protected override isEmpty(): boolean {
    return !this.value.trim() && !this._bad;
  }

  /** Text that is not a color blocks the form, whether it was typed or set by the app. */
  protected override validateForForm(): string {
    const unreadable = this.hasUpdated && !!this.value.trim() && !this._color;
    return this._bad || unreadable ? this._badMessage : "";
  }

  /**
   * Empties the field, also text that is no color: the value is empty already then, so
   * `value = ""` changes nothing. Sends no event.
   */
  clear(): void {
    this.setValueFromFormState("");
    this._validation.clear();
    this.syncValidity();
  }

  protected override onFormReset(): void {
    super.onFormReset();
    this._validation.clear();
  }

  private _emit(type: "vu-input" | "vu-change"): void {
    const color = this._color;
    this.dispatchEvent(
      new CustomEvent<VuColorFieldChangeDetail>(type, {
        detail: {
          value: this.value,
          hex: color ? rgbToHexA(color.rgb, color.alpha) : "",
          rgb: color ? { ...color.rgb } : null,
          hsl: color ? { ...color.hsl } : null,
          alpha: color?.alpha ?? 1,
        },
        bubbles: true,
        composed: true,
      }),
    );
  }

  /** Takes an edited color (`null` clears) and reports it when it changes the value. */
  private _setColor(color: FieldColor | null): void {
    this._color = color;
    this._bad = false;
    const next = formatFieldColor(color, this.format);
    if (next === this.value) return;
    this._ownValue = next;
    this.value = next;
    this.syncFormValue();
    this._emit("vu-input");
  }

  /** `undefined` when the text is neither a color (or number) nor empty. */
  private _read(text: string): FieldColor | null | undefined {
    if (!text.trim()) return null;
    const channel = this._channel;
    if (channel) {
      const n = parseChannelText(text);
      return n === null ? undefined : writeChannel(this._color, channel, n);
    }
    return parseFieldColor(text, this.renderRoot as ParentNode, this._color?.hsl) ?? undefined;
  }

  private _commit(): void {
    if (this._draft !== null) {
      const color = this._read(this._draft);
      if (color === undefined) {
        /* The text stays, so the typo can be fixed. */
        this._bad = true;
      } else {
        this._draft = null;
        this._setColor(color);
      }
      this._validateNow();
    }
    if (this.value === this._committed) return;
    this._committed = this.value;
    this._emit("vu-change");
  }

  private _onInput = (e: Event): void => {
    e.stopPropagation();
    const text = (e.target as HTMLInputElement).value;
    this._draft = text;
    const color = this._read(text);
    if (color !== undefined) this._setColor(color);
  };

  private _step(channel: EditableChannel, key: string, large: boolean): boolean {
    const { max } = CHANNELS[channel];
    const now = this._color ? readChannel(this._color, channel) : 0;
    const step = large ? 10 : 1;
    let next: number;
    if (key === "ArrowUp") next = now + step;
    else if (key === "ArrowDown") next = now - step;
    else if (key === "PageUp") next = now + 10;
    else if (key === "PageDown") next = now - 10;
    else return false;
    this._draft = null;
    this._setColor(writeChannel(this._color, channel, Math.min(max, Math.max(0, next))));
    this._commit();
    return true;
  }

  private _onKeydown = (e: KeyboardEvent): void => {
    if (isComposingKey(e) || e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key === "Enter") {
      this._commit();
      if (!this.readonly) {
        submitOnEnter(e, this, () => this.internals.form ?? this.closest("form"));
      }
      return;
    }
    if (this.readonly) return;
    if (e.key === "Escape" && this._draft !== null) {
      /* Drops the typed text only; a surrounding dialog stays open. */
      e.stopPropagation();
      this._draft = null;
      this._bad = false;
      this.validateInput();
      this.syncValidity();
      return;
    }
    const channel = this._channel;
    if (channel && this._step(channel, e.key, e.shiftKey)) e.preventDefault();
  };

  private _onContainerClick = (e: MouseEvent): void => {
    if (e.target !== this._input && !this.disabled) this._input?.focus();
  };

  private _renderInput() {
    const channel = this._channel;
    const spec = channel ? CHANNELS[channel] : null;
    const now = channel && this._color ? readChannel(this._color, channel) : null;
    const showError = this._validation.showError || this._bad;
    const describedBy = showError
      ? this._validation.errorId
      : this._validation.showHint
        ? this._validation.hintId
        : "";
    return html`<input
        part="input"
        id="${this._id}-input"
        type="text"
        dir="ltr"
        role=${spec ? "spinbutton" : nothing}
        inputmode=${spec ? "numeric" : nothing}
        autocomplete="off"
        autocapitalize="off"
        spellcheck="false"
        placeholder=${this.placeholder || nothing}
        .value=${live(this._draft ?? this._valueText)}
        ?disabled=${this.disabled}
        ?readonly=${this.readonly}
        ?required=${this.required}
        aria-label=${this._hasLabel ? nothing : this._name}
        aria-invalid=${showError ? "true" : "false"}
        aria-describedby=${describedBy || nothing}
        aria-valuemin=${spec ? 0 : nothing}
        aria-valuemax=${spec ? spec.max : nothing}
        aria-valuenow=${now ?? nothing}
        aria-valuetext=${spec && now !== null ? `${now}${spec.unit}` : nothing}
        @input=${this._onInput}
        @change=${(e: Event) => e.stopPropagation()}
        @blur=${this._commit}
        @keydown=${this._onKeydown}
      />
      ${spec?.unit ? html`<span part="unit" class="unit" aria-hidden="true">${spec.unit}</span>` : nothing}`;
  }

  override render() {
    const color = this._color;
    const errors = this._bad ? [this._badMessage] : this.validationErrors;
    const showError = this._validation.showError || this._bad;
    /* eslint-disable lit-a11y/click-events-have-key-events -- a click on the padding only focuses the input */
    return html`<div class="field" part="field">
      <label
        class="field-label"
        part="label"
        for="${this._id}-input"
        aria-hidden=${this._hasLabel ? nothing : "true"}
      >
        <slot name="label" @slotchange=${() => this.requestUpdate()}>${this.label}</slot>
      </label>
      <div
        class=${classMap({ container: true, bad: this._bad })}
        part="container"
        @click=${this._onContainerClick}
      >
        ${when(
          !this._channel,
          () =>
            html`<span
              part="swatch"
              class=${classMap({ swatch: true, empty: !color })}
              aria-hidden="true"
              style=${styleMap({ "--_swatch": color ? rgbToHexA(color.rgb, color.alpha) : null })}
            ></span>`,
        )}
        ${this._renderInput()}
      </div>
      ${when(this._validation.showHint && !showError, () =>
        renderFieldHint({ hintId: this._validation.hintId, hintText: this.hint }),
      )}
      ${when(showError, () => renderFieldErrors({ errorId: this._validation.errorId, errors }))}
    </div>`;
    /* eslint-enable lit-a11y/click-events-have-key-events */
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "vu-color-field": VuColorField;
  }
}
