import { html, nothing, type PropertyValues, type TemplateResult } from "lit";
import { localized } from "@lit/localize";
import { customElement, property, state } from "lit/decorators.js";
import { classMap } from "lit/directives/class-map.js";
import { when } from "lit/directives/when.js";
import { FormControlBase, type FormState } from "../internals/form/form-control-base.js";
import { FieldValidationController } from "../internals/form/field-validation-controller.js";
import {
  customFieldValidator,
  requiredFieldValidator,
} from "../internals/form/field-validation.js";
import { renderFieldErrors, renderFieldHint } from "../internals/form/field-validation-render.js";
import { unshadowFormControlFields } from "../internals/form/unshadow-fields.js";
import { withComponentPresets } from "../internals/controllers/preset-controller.js";
import { ICONS } from "../internals/icon.js";
import { toAsciiDigits } from "../internals/utils/ascii-digits.js";
import { getLocale, msg, str } from "../internals/utils/localize.js";
import { slotOrPropVisible } from "../internals/utils/slot.js";
import { VuIcon } from "../icon/icon.js";
import { implicitlySubmit } from "../input/internals/input-implicit-submit.js";
import {
  appendKey,
  cleanPadValue,
  decimalSeparator,
  formatAmount,
  padNumber,
  type PadRules,
} from "./internals/number-pad-value.js";
import { isExpressiveMotion, readMotionDurationMs } from "../internals/utils/motion.js";
import { playShake } from "../internals/utils/shake.js";
import { playEntry } from "./internals/number-pad-motion.js";
import { numberPadStyles } from "./number-pad.style.js";
import type {
  VuNumberPadChangeDetail,
  VuNumberPadCompleteDetail,
  VuNumberPadMode,
  VuNumberPadSize,
} from "./number-pad.types.js";

export type {
  VuNumberPadChangeDetail,
  VuNumberPadCompleteDetail,
  VuNumberPadInvalidDetail,
  VuNumberPadMode,
  VuNumberPadSize,
} from "./number-pad.types.js";

/** Validator signature for `validations` (inherited from the form control base). */
export type { VuFormValidation } from "../internals/form/form-control-base.js";

/** Press on the delete key that clears everything. */
const CLEAR_HOLD_MS = 600;

/** Cells of the 3 × 4 grid, in reading order. */
const DECIMAL_CELL = 9;
const DELETE_CELL = 11;
const CELL_KEYS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", ".", "0"];

/**
 * @element vu-number-pad
 *
 * @summary A number pad component with PIN and amount entry, a display, and keyboard support.
 *
 * @status stable
 * @since 0.1.0
 *
 * @documentation https://velkinui.com/docs/components/number-pad
 * @dependency vu-icon
 *
 * @uiVModel value vu-change detail=value
 *
 * @slot label - Rich label; wins over the string `label`.
 * @slot start - Before the amount, for example a currency symbol.
 * @slot end - After the amount.
 * @slot extra - One control in the free cell left of `0`, for example a fingerprint button. Not shown while the decimal key is there.
 * @slot hint - Rich helper text; wins over the string `hint`.
 * @slot error - Replaces the default validation messages.
 *
 * @property {string} value - The entry. An amount always uses `.` as the decimal separator. Never reflected to an attribute. Default: `""`.
 * @property {VuNumberPadMode} mode - `pin` takes digits and shows dots, `amount` takes a decimal number and shows it. Default: `"pin"`.
 * @property {number} maxLength - Most digits (decimals count); `0` is unlimited. In `pin` mode it also sets the number of dots and when `vu-complete` fires. Default: `0`.
 * @property {number} fractionDigits - Decimals of an amount; `0` removes the decimal key. Default: `2`.
 * @property {boolean} hideDisplay - Shows the keys only, for a value shown elsewhere such as a `vu-otp`. Default: `false`.
 * @property {VuNumberPadSize} size - Key and display scale. Default: `"md"`.
 * @property {string} label - Plain label above the display; also names the pad. Default: `""`.
 * @property {string} hint - Plain helper text. Default: `""`.
 * @property {string} ariaLabel - Accessible name when there is no visible label.
 * @property {string} name - Form field name. Default: `""`.
 * @property {string | null} formId - ID of an external `<form>`; HTML attribute is `formid`. Default: `null`.
 * @property {boolean} required - Needs an entry before the form can submit. Default: `false`.
 * @property {string} requiredMessage - Message when `required` fails.
 * @property {boolean} disabled - Non-interactive state. Default: `false`.
 * @property {boolean} readonly - Keeps the value and the form entry, ignores the keys. Default: `false`.
 * @property {VuFormValidation[]} validations - Custom validators; each gets the value.
 * @property {boolean} showErrors - Renders validation errors below the keys. Default: `false`.
 * @property {boolean} validationActive - Shows validation after activation. Default: `false`.
 * @property {boolean} invalid - Reflects the last validation run. Default: `false`.
 *
 * @csspart field - Column with every region.
 * @csspart label - The label.
 * @csspart display - The dots or the amount.
 * @csspart dot - One digit of a PIN.
 * @csspart amount - The amount text.
 * @csspart keys - The key grid.
 * @csspart key - One key.
 * @csspart delete - The delete key (also a `key`).
 * @csspart hint - Helper text region.
 * @csspart error-message - Validation error region.
 * @csspart error-line - One validation message.
 *
 * @cssproperty --number-pad-key-size - Height of a key. Default: `3.5rem` (`2.75rem` / `4.5rem` for `sm` / `lg`).
 * @cssproperty --number-pad-key-radius - Corner radius of a key. Default: `--vu-radius-lg`.
 * @cssproperty --number-pad-gap - Space between keys.
 *
 * @fires {CustomEvent<VuNumberPadChangeDetail>} vu-change - Fired after each key that changes the value.
 * @fires {CustomEvent<VuNumberPadCompleteDetail>} vu-complete - Fired in `pin` mode when the last of `maxLength` digits is entered.
 * @fires {CustomEvent<VuNumberPadInvalidDetail>} vu-invalid - Fired when validation messages are recomputed.
 *
 * @method clear Empties the value without an event.
 * @method reject Empties the value after a wrong PIN without an event; the dots turn red and shake. Say why in text of your own.
 * @method validateInput Runs the validators; true when the entry is valid.
 */
@customElement("vu-number-pad")
@localized()
@withComponentPresets
export class VuNumberPad extends FormControlBase {
  private static _idCounter = 0;

  static override styles = numberPadStyles;

  static dependencies: Record<string, CustomElementConstructor> = { "vu-icon": VuIcon };

  /** The entry; an amount always uses `.` as the decimal separator. */
  @property({ type: String }) value = "";
  /** Digits shown as dots, or a decimal number shown as text. */
  @property({ type: String, reflect: true }) mode: VuNumberPadMode = "pin";
  /** Most digits; `0` is unlimited. */
  @property({ type: Number }) maxLength = 0;
  /** Decimals of an amount; `0` removes the decimal key. */
  @property({ type: Number }) fractionDigits = 2;
  /** Shows the keys only. */
  @property({ type: Boolean, reflect: true }) hideDisplay = false;
  /** Key and display scale. */
  @property({ type: String, reflect: true }) size: VuNumberPadSize = "md";
  /** Plain label; slotted `label` wins when it has assigned content. */
  @property({ type: String }) label = "";
  /** Plain helper text; slotted `hint` wins when it has assigned content. */
  @property({ type: String }) hint = "";
  /** Accessible name when there is no visible label. */
  @property({ type: String }) override ariaLabel = "";
  /** Shows validation after activation. */
  @property({ type: Boolean, reflect: true }) showErrors = false;
  /** Drives invalid styling after activation. */
  @property({ type: Boolean, reflect: true }) validationActive = false;
  /** True when the last validation run found errors. */
  @property({ type: Boolean, reflect: true }) invalid = false;

  @state() validationErrors: string[] = [];
  /** Cell holding the pad's one tab stop. */
  @state() private _cell = 0;
  /** How many dots of a refused PIN still show. */
  @state() private _refused = 0;
  private _refusalTimer: ReturnType<typeof setTimeout> | undefined;

  private readonly _id = `vu-number-pad-${VuNumberPad._idCounter++}`;
  private readonly _validation = new FieldValidationController(this, "vu-number-pad");
  private _clearTimer: ReturnType<typeof setTimeout> | undefined;
  /** The current press already cleared everything, so its click must not delete too. */
  private _heldClear = false;
  /** The last entry came from the physical keyboard, so Enter means "done", not "press this key". */
  private _typing = false;

  /** Host `aria-label` names the pad (the `ariaLabel` prop maps to `arialabel`). */
  static override get observedAttributes(): string[] {
    return [...super.observedAttributes, "aria-label"];
  }

  constructor() {
    super();
    unshadowFormControlFields(this);
  }

  private get _rules(): PadRules {
    const whole = (n: unknown) => Math.max(0, Math.floor(Number(n) || 0));
    return {
      mode: this.mode === "amount" ? "amount" : "pin",
      maxLength: whole(this.maxLength),
      fractionDigits: whole(this.fractionDigits),
    };
  }

  /** The value as far as the rules allow it; what is shown, submitted and extended. */
  private get _entry(): string {
    return cleanPadValue(this.value, this._rules);
  }

  private get _hasDecimalKey(): boolean {
    return this.mode === "amount" && this._rules.fractionDigits > 0;
  }

  private get _hasLabel(): boolean {
    return slotOrPropVisible(this, "label", this.label);
  }

  /** Name for assistive tech when no label is visible. */
  private get _name(): string {
    return (
      this.ariaLabel.trim() ||
      this.getAttribute("aria-label")?.trim() ||
      this.externalLabelText() ||
      msg("Number pad", { desc: "Accessible name for a number pad without a label." })
    );
  }

  override attributeChangedCallback(name: string, old: string | null, value: string | null): void {
    super.attributeChangedCallback(name, old, value);
    if (name === "aria-label" && old !== value) this.requestUpdate();
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.addEventListener("invalid", this._onInvalid);
    /* Secret: a PIN must not reach the markup through the reflected default. */
    this.captureDefaultValue(this.value, true);
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.removeEventListener("invalid", this._onInvalid);
    this._stopClearHold();
    this._endRefusal();
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
    super.willUpdate(changed);
    /* The key with the tab stop can go away: a currency without cents has no decimal key. */
    if (this._cell === DECIMAL_CELL && !this._hasDecimalKey) this._cell = 0;
  }

  override updated(changed: PropertyValues<this>): void {
    if (
      changed.has("value") ||
      changed.has("mode") ||
      changed.has("maxLength") ||
      changed.has("fractionDigits") ||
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

  /** Empties the value, for example after a wrong PIN; fires no event. */
  clear(): void {
    this.value = "";
  }

  /** For a wrong PIN: the dots turn red and shake, and the value is empty at once; fires no event. */
  reject(): void {
    const { length } = this._entry;
    this._endRefusal();
    this.clear();
    if (!length) return;
    this._refused = length;
    this._refusalTimer = setTimeout(this._endRefusal, readMotionDurationMs(this, "moment"));
    void this.updateComplete.then(() => {
      const shown = this.renderRoot.querySelector<HTMLElement>(".dots, .amount-value");
      if (shown && isExpressiveMotion(shown)) playShake(shown);
    });
  }

  private _endRefusal = (): void => {
    clearTimeout(this._refusalTimer);
    this._refused = 0;
  };

  override focus(options?: FocusOptions): void {
    this._key(this._cell)?.focus(options);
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

  /** A blocked native submit (or `checkValidity()`) reports here. */
  private _onInvalid = (): void => {
    this._validation.validateNow(this._validators(), { syncValidity: () => this.syncValidity() });
  };

  /** A trailing separator (`12.`) is only a typing state. */
  protected override getFormValue(): FormState {
    return this._entry.replace(/\.$/, "");
  }

  protected override setValueFromFormState(formState: FormState): void {
    this.value = typeof formState === "string" ? formState : "";
  }

  protected override getValidityAnchor(): HTMLElement | undefined {
    return this._key(this._cell) ?? undefined;
  }

  protected override getNativeControl(): HTMLElement | null {
    return this._key(this._cell);
  }

  protected override getValidationValue(): string {
    return this.getFormValue() as string;
  }

  protected override isEmpty(): boolean {
    return this._entry === "";
  }

  protected override validateForForm(): string {
    const { mode, maxLength } = this._rules;
    const length = this._entry.length;
    if (mode !== "pin" || !maxLength || !length || length >= maxLength) return "";
    return msg(str`Enter all ${maxLength} digits.`, {
      desc: "vu-number-pad: the PIN is shorter than its fixed length",
    });
  }

  protected override onFormReset(): void {
    super.onFormReset();
    this._validation.clear();
  }

  private _key(cell: number): HTMLButtonElement | null {
    return this.renderRoot?.querySelector<HTMLButtonElement>(`[data-cell="${cell}"]`) ?? null;
  }

  private _set(next: string): void {
    const before = this._entry;
    if (this.disabled || this.readonly || next === before) return;
    this._endRefusal();
    this.value = next;
    this.syncFormValue();
    this.syncValidity();
    const { mode, maxLength } = this._rules;
    this.dispatchEvent(
      new CustomEvent<VuNumberPadChangeDetail>("vu-change", {
        detail: { value: next, number: mode === "amount" ? padNumber(next) : null },
        bubbles: true,
        composed: true,
      }),
    );
    if (this.validationActive) this.validateInput();
    if (
      mode === "pin" &&
      maxLength > 0 &&
      next.length > before.length &&
      next.length === maxLength
    ) {
      this.dispatchEvent(
        new CustomEvent<VuNumberPadCompleteDetail>("vu-complete", {
          detail: { value: next },
          bubbles: true,
          composed: true,
        }),
      );
    }
  }

  private _enter(key: string): void {
    this._set(appendKey(this._entry, key, this._rules));
  }

  private _onKeyClick(key: string): void {
    this._typing = false;
    const before = this._entry.length;
    this._enter(key);
    if (this._entry.length > before) {
      void this.updateComplete.then(() => playEntry(this.renderRoot));
    }
  }

  private _onDeleteClick = (): void => {
    this._typing = false;
    if (this._heldClear) {
      this._heldClear = false;
      return;
    }
    this._set(this._entry.slice(0, -1));
  };

  private _startClearHold = (e: PointerEvent): void => {
    this._stopClearHold();
    this._heldClear = false;
    if (e.button !== 0 || this.disabled || this.readonly) return;
    this._clearTimer = setTimeout(() => {
      this._heldClear = true;
      this._set("");
    }, CLEAR_HOLD_MS);
  };

  private _stopClearHold = (): void => {
    clearTimeout(this._clearTimer);
    this._clearTimer = undefined;
  };

  /** Arrow keys follow the picture, which is the same in right-to-left pages. */
  private _move(key: string): boolean {
    const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -3, ArrowDown: 3 }[key];
    if (!step) return false;
    const target = this._cell + step;
    const sameRow = Math.floor(target / 3) === Math.floor(this._cell / 3);
    if (Math.abs(step) === 1 && !sameRow) return true;
    const next = this._key(target);
    if (next) {
      this._cell = target;
      next.focus();
    }
    return true;
  }

  private _onKeydown = (e: KeyboardEvent): void => {
    if (e.altKey || e.ctrlKey || e.metaKey || e.isComposing) return;
    if (this._move(e.key)) {
      this._typing = false;
      e.preventDefault();
      return;
    }
    if (e.key === "Enter" && this._typing) {
      e.preventDefault();
      const form = this.internals.form ?? this.closest("form");
      if (form) {
        implicitlySubmit(form);
        return;
      }
      /* `vu-form` leaves Enter on a button alone, so it gets this one from the pad itself. */
      e.stopPropagation();
      this.dispatchEvent(
        new KeyboardEvent("keydown", {
          key: "Enter",
          code: e.code,
          bubbles: true,
          composed: true,
          cancelable: true,
        }),
      );
      return;
    }
    const digit = toAsciiDigits(e.key);
    if (/^\d$/.test(digit)) this._enter(digit);
    else if (e.key === "." || e.key === "," || e.key === "Decimal") this._enter(".");
    else if (e.key === "Backspace") this._set(this._entry.slice(0, -1));
    else if (e.key === "Delete") this._set("");
    else return;
    this._typing = true;
    e.preventDefault();
  };

  private _onFocusIn = (e: FocusEvent): void => {
    const cell = Number((e.target as HTMLElement).dataset["cell"] ?? NaN);
    if (Number.isInteger(cell)) this._cell = cell;
  };

  /** Spoken after each key: how many digits a PIN has, never which. */
  private get _statusText(): string {
    const entry = this._entry;
    const { mode, maxLength } = this._rules;
    if (mode === "amount") {
      return entry
        ? formatAmount(entry, getLocale())
        : msg("Empty", { desc: "vu-number-pad: spoken when the amount has been cleared" });
    }
    return maxLength
      ? msg(str`Digits entered: ${entry.length} of ${maxLength}`, {
          desc: "vu-number-pad: spoken after each PIN digit, e.g. 2 of 4",
        })
      : msg(str`Digits entered: ${entry.length}`, {
          desc: "vu-number-pad: spoken after each PIN digit when the length is not fixed",
        });
  }

  private _renderDisplay(): TemplateResult {
    const entry = this._entry;
    if (this.mode === "amount") {
      const shown = [...formatAmount(entry, getLocale())];
      return html`<div
        class=${classMap({ display: true, amount: true, empty: !entry })}
        part="display"
        aria-hidden="true"
      >
        <slot name="start"></slot
        ><span class="amount-value" part="amount"
          >${shown.slice(0, -1).join("")}<span class="last">${shown.at(-1)}</span></span
        ><slot name="end"></slot>
      </div>`;
    }
    const dots = Math.max(this._rules.maxLength, entry.length, this._refused);
    return html`<div class="display" part="display" aria-hidden="true">
      <div class="dots">
        ${Array.from(
          { length: dots },
          (_, i) =>
            html`<span
              class=${classMap({
                dot: true,
                filled: i < entry.length,
                refused: i < this._refused,
              })}
              part="dot"
            ></span>`,
        )}
      </div>
    </div>`;
  }

  private _renderKey(cell: number, text: string): TemplateResult {
    const decimal = cell === DECIMAL_CELL;
    return html`<button
      type="button"
      class=${classMap({ key: true, plain: decimal })}
      part="key"
      data-cell=${cell}
      tabindex=${this._cell === cell ? 0 : -1}
      aria-label=${
        decimal
          ? msg("Decimal separator", { desc: "vu-number-pad: name of the . or , key" })
          : nothing
      }
      ?disabled=${this.disabled}
      @click=${() => this._onKeyClick(CELL_KEYS[cell]!)}
    >
      ${text}
    </button>`;
  }

  private _renderKeys(): TemplateResult {
    return html`<div
      class="keys"
      part="keys"
      role="group"
      aria-label=${this._hasLabel ? nothing : this._name}
      aria-labelledby=${this._hasLabel ? `${this._id}-label` : nothing}
      aria-describedby=${this._validation.ariaDescribedBy() || nothing}
      aria-disabled=${this.disabled || this.readonly ? "true" : nothing}
      @keydown=${this._onKeydown}
      @focusin=${this._onFocusIn}
    >
      ${CELL_KEYS.map((key, cell) => {
        if (cell !== DECIMAL_CELL) return this._renderKey(cell, key);
        return this._hasDecimalKey
          ? this._renderKey(cell, decimalSeparator(getLocale()))
          : html`<span class="extra" @keydown=${(e: Event) => e.stopPropagation()}
              ><slot name="extra"></slot
            ></span>`;
      })}
      <button
        type="button"
        class="key plain"
        part="key delete"
        data-cell=${DELETE_CELL}
        tabindex=${this._cell === DELETE_CELL ? 0 : -1}
        aria-label=${msg("Delete last digit", { desc: "vu-number-pad: name of the delete key" })}
        aria-description=${msg("Hold to clear.", {
          desc: "vu-number-pad: what a long press on the delete key does",
        })}
        ?disabled=${this.disabled}
        @click=${this._onDeleteClick}
        @pointerdown=${this._startClearHold}
        @pointerup=${this._stopClearHold}
        @pointerleave=${this._stopClearHold}
        @pointercancel=${this._stopClearHold}
        @contextmenu=${(e: Event) => e.preventDefault()}
      >
        <vu-icon icon=${ICONS.keypadDelete} aria-hidden="true"></vu-icon>
      </button>
    </div>`;
  }

  override render() {
    return html`<div class="field" part="field">
      <div
        class="pad-label"
        part="label"
        id="${this._id}-label"
        aria-hidden=${this._hasLabel ? nothing : "true"}
      >
        <slot name="label" @slotchange=${() => this.requestUpdate()}>${this.label}</slot>
      </div>
      ${when(!this.hideDisplay, () => this._renderDisplay())}
      <span class="visually-hidden" role="status">${this._statusText}</span>
      ${this._renderKeys()}
      ${when(this._validation.showHint, () =>
        renderFieldHint({ hintId: this._validation.hintId, hintText: this.hint }),
      )}
      ${when(this._validation.showError, () =>
        renderFieldErrors({ errorId: this._validation.errorId, errors: this.validationErrors }),
      )}
    </div>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "vu-number-pad": VuNumberPad;
  }
}
