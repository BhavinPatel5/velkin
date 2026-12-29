import { localized } from "@lit/localize";
import { html, LitElement, nothing, type PropertyValues } from "lit";
import { customElement, property, query, state } from "lit/decorators.js";
import { FormControlBase, type FormState } from "../internals/form/form-control-base.js";
import { FieldValidationController } from "../internals/form/field-validation-controller.js";
import {
  customFieldValidator,
  requiredFieldValidator,
} from "../internals/form/field-validation.js";
import { msg } from "../internals/utils/localize.js";
import type { FieldValidator } from "../internals/form/field-validation.types.js";
import { unshadowFormControlFields } from "../internals/form/unshadow-fields.js";
import { hasLightChildrenInSlot, slotOrPropVisible } from "../internals/utils/slot.js";
import { defaultTruePresenceConverter } from "../internals/utils/boolean-attribute.js";
import { isComposingKey } from "../internals/utils/composition.js";
import { VuIcon } from "../icon/icon.js";
import { VuSpinner } from "../spinner/spinner.js";
import { emitInputChange, emitInputClear, emitInputFile } from "./internals/input-events.js";
import { fileListLabel, formatInputFileSize, sumFileSizes } from "./internals/input-file.js";
import { renderInput, type InputRenderHost } from "./internals/input-render.js";
import { emittedInputValue, stepInputNumber } from "./internals/input-value.js";
import { submitOnEnter } from "./internals/input-implicit-submit.js";
import { justAccepted, settleFieldStatus } from "../internals/form/success-line.js";
import { drawMark } from "../internals/styles/drawn-mark.css.js";
import { inputStyles } from "./input.style.js";
import type { VuInputSize, VuInputStatus, VuInputType, VuInputValue } from "./input.types.js";
import { withComponentPresets } from "../internals/controllers/preset-controller.js";

import type {
  VuInputChangeDetail,
  VuInputClearDetail,
  VuInputFileDetail,
  VuInputInvalidDetail,
  VuInputValidation,
} from "./input.types.js";
import { SlotPresenceController } from "../internals/controllers/slot-presence.js";
export type {
  VuInputChangeDetail,
  VuInputClearDetail,
  VuInputFileDetail,
  VuInputInvalidDetail,
  VuInputSize,
  VuInputStatus,
  VuInputType,
  VuInputValidation,
  VuInputValue,
};

/** Validator signature for `validations` (inherited from the form control base). */
export type { VuFormValidation } from "../internals/form/form-control-base.js";

/**
 * @element vu-input
 *
 * @summary A text field component with label, hint, and validation.
 *
 * @status stable
 * @since 0.1.0
 *
 * @documentation https://velkinui.com/docs/components/input
 * @dependency vu-icon
 *
 * @uiVModel value vu-change
 *
 * @slot label - Rich label markup; takes precedence over string `label` when assigned.
 * @slot hint - Optional helper copy (HTML); overrides string `hint` when assigned.
 * @slot error - Replaces the default messages while a validation fails. Return an error of your own, such as from the server, from `validations`.
 * @slot start - Leading icon or affix inside the field container.
 * @slot end - Trailing icon or affix inside the field container.
 *
 * @property {VuInputSize} size - Field scale. Default: `"md"`.
 * @property {boolean} block - Stretches the field to the container width. Default: `false`.
 * @property {string} name - Form field name. Default: `""`.
 * @property {string} defaultValue - Value restored on form reset; HTML attribute is `defaultvalue` (seeds `value` when no `value` is given). Default: `""`.
 * @property {string | null} formId - ID of an external `<form>`; HTML attribute is `formid` (mapped onto the native `form` attribute). Default: `null`.
 * @property {boolean} disabled - Non-interactive state. Default: `false`.
 * @property {boolean} readonly - Read-only; keeps focus without editing. Default: `false`.
 * @property {boolean} required - Marks the field required for form validation. Default: `false`.
 * @property {string} requiredMessage - Message when `required` fails. Default: `"This field is required."`.
 * @property {VuInputValue} value - Current value; `number` when `type="number"`. The HTML `value` attribute sets the initial value.
 * @property {string} placeholder - Placeholder or file-input fallback label.
 * @property {string} label - Plain-text label; slotted `label` wins when assigned.
 * @property {string} hint - Helper text; `hint` slot wins when assigned.
 * @property {VuInputType} type - Native type, or `textarea` / `file`. Default: `"text"`.
 * Enter in a single-line field inside a native `<form>` performs implicit submission (clicks the
 * default submit button, or submits when it is the only text field); `preventDefault()` on `keydown` cancels it.
 * @property {VuInputValidation[]} validations - Custom validators returning `true` or an error string.
 * @property {boolean} loading - Shows a trailing spinner. Default: `false`.
 * @property {boolean} showErrors - Shows validation messages after `validationActive`. Default: `false`.
 * @property {boolean} clearable - Shows a clear button when the field has a value. Default: `false`.
 * @property {boolean} showNumberButtons - Shows +/- controls for `type="number"`. Default: `false`.
 * @property {boolean} showPasswordToggle - Shows a password visibility toggle. Default: `true`.
 * @property {string | null} step - Native `step` for number inputs.
 * @property {string | null} min - Native `min` constraint.
 * @property {string | null} max - Native `max` constraint.
 * @property {string} autocapitalize - Native `autocapitalize`. Default: `"off"`.
 * @property {string} autocomplete - Native `autocomplete`. Set it for personal data (`email`, `name`, `current-password`), or the browser cannot fill it in. Default: `"off"`.
 * @property {boolean} spellcheck - Native `spellcheck`. Default: `false`.
 * @property {string} dir - Text direction of the inner control (`ltr` / `rtl` / `auto`). Default: `""` (inherits the document direction).
 * @property {number} rows - Textarea row count. Default: `6`.
 * @property {string} resizable - Textarea resize mode. Default: `"none"`.
 * @property {string} accept - File input accept filter.
 * @property {boolean} multiple - Allows multiple files when `type="file"`. Default: `false`.
 * @property {string | null} inputmode - Native `inputmode` hint.
 * @property {string | null} enterkeyhint - Native `enterkeyhint` for virtual keyboards.
 * @property {string | null} pattern - Native `pattern` validation regex.
 * @property {number | null} minlength - Native minimum string length.
 * @property {number | null} maxlength - Native maximum string length.
 * @property {string | null} list - ID of a light-DOM `<datalist>`; its options are mirrored into the shadow root (live).
 * @property {number | null} nativeSize - Native `size` attribute (character width).
 * @property {boolean} autofocus - Focuses the control on connect. Default: `false`.
 * @property {boolean} capture - Enables capture on file inputs. Default: `false`.
 * @property {VuInputStatus} status - Set `success` once the app accepted the value, such as a free user name: a tick is drawn under the field, in place of the hint. Any edit sets it back to `idle`. Default: `"idle"`.
 * @property {string} successMessage - Text beside the tick; empty uses a default. Set it before `status`, so that screen readers announce it.
 * @property {string} ariaLabel - Accessible name when no visible label is present.
 * @property {string | null} ariaLabelledby - IDs of light-DOM elements that label the control (resolved in the host's tree; HTML attribute is `arialabelledby`).
 * @property {string} id - Native host `id` (reflects); also prefixes internal control ids when set.
 * @property {boolean} validationActive - Shows validation affordances after interaction. Default: `false`.
 * @property {boolean} invalid - Reflects validation failure state. Default: `false`.
 *
 * @cssproperty --inp-radius - Field corner radius. Default: scales with `size` (8 / 10 / 12px at the default theme radius, via `--fc-radius`).
 *
 * @csspart field - Column stacking label, control row, hint, and error.
 * @csspart label - Label wired to the native control.
 * @csspart start - Leading affix wrapper.
 * @csspart end - Trailing affix wrapper.
 * @csspart container - Field chrome wrapping the native control and actions.
 * @csspart input - Native `<input>` or `<textarea>`.
 * @csspart toggle-password - Password visibility toggle.
 * @csspart clear-button - Clear value control.
 * @csspart loading-indicator - Loading spinner on the trailing edge.
 * @csspart number-stepper - Increment/decrement button group for `type="number"`.
 * @csspart button - Shared part on stepper buttons.
 * @csspart button--decrease - Decrease button.
 * @csspart button--increase - Increase button.
 * @csspart hint - Helper text region.
 * @csspart result - Tick and message shown while `status` is `success`.
 * @csspart error-message - Validation error region.
 * @csspart error-line - One default validation string.
 * @csspart file-info - Selected file count and size readout.
 * @csspart file-label - Visible label for file inputs.
 *
 * @fires {CustomEvent<VuInputChangeDetail>} vu-change - When the value updates: on every key press while typing.
 * @fires {CustomEvent<VuInputClearDetail>} vu-clear - After the value is cleared.
 * @fires {CustomEvent<VuInputInvalidDetail>} vu-invalid - When validation messages are recomputed.
 * @fires {CustomEvent<VuInputFileDetail>} vu-file - After file selection changes.
 *
 * @method validateInput - Recomputes validation messages and returns whether the field is valid.
 * @method clear - Clears the value and emits `vu-clear`.
 * @method focus - Focuses the native control.
 */
@customElement("vu-input")
@localized()
@withComponentPresets
export class VuInput extends FormControlBase {
  /* Marks filled slots on the host so empty regions hide in every engine. */
  private readonly slotPresence = new SlotPresenceController(this);
  static override styles = inputStyles;

  /** `null` is an empty value here, also for `type="number"`. */
  static nullableProps = ["value"];

  static override shadowRootOptions = {
    ...LitElement.shadowRootOptions,
    delegatesFocus: true,
  };

  static dependencies: Record<string, CustomElementConstructor> = {
    "vu-icon": VuIcon,
    "vu-spinner": VuSpinner,
  };

  /** Field scale; mirrors `vu-counter`. */
  @property({ type: String, reflect: true }) size: VuInputSize = "md";
  /** Stretches the field to the container width. */
  @property({ type: Boolean, reflect: true }) block = false;

  /** Current value; bind for controlled usage and listen on `vu-change`. */
  @property({ type: String }) value: VuInputValue = "";
  /** Placeholder for text modes; fallback label for file mode. */
  @property({ type: String }) placeholder = "";
  /** Plain-text label; slotted `label` wins when assigned. */
  @property({ type: String }) label = "";
  /** Helper text; `hint` slot wins when assigned. */
  @property({ type: String }) hint = "";
  /** Native input type, or `textarea` / `file`. */
  @property({ type: String, reflect: true }) type: VuInputType = "text";
  /** Shows a trailing spinner. */
  @property({ type: Boolean, reflect: true }) loading = false;
  /** Shows validation messages after interaction. */
  @property({ type: Boolean, reflect: true }) showErrors = false;
  /** Shows a clear affordance when the field has content. */
  @property({ type: Boolean, reflect: true }) clearable = false;
  /** Shows increment/decrement buttons for number fields. */
  @property({ type: Boolean }) showNumberButtons = false;
  /** Shows a password visibility toggle. */
  @property({ type: Boolean, converter: defaultTruePresenceConverter }) showPasswordToggle = true;

  /** Marks the field required for form validation. */
  @property({ type: Boolean, reflect: true }) override required = false;
  /** Native `step` for number inputs. */
  @property({ type: String }) step: string | null = null;
  /** Native `min` constraint. */
  @property({ type: String }) min: string | null = null;
  /** Native `max` constraint. */
  @property({ type: String }) max: string | null = null;
  /** Native `autocapitalize`. */
  @property({ type: String }) override autocapitalize = "off";
  /** Native `autocomplete`. */
  @property({ type: String }) autocomplete = "off";
  /** Native `spellcheck`. */
  @property({ type: Boolean }) override spellcheck = false;
  /** Text direction of the inner control; empty inherits from the document. */
  @property({ type: String }) override dir = "";
  /** Textarea row count. */
  @property({ type: Number }) rows = 6;
  /** Textarea resize mode. */
  @property({ type: String }) resizable = "none";
  /** File input accept filter. */
  @property({ type: String }) accept = "";
  /** Allows multiple files when `type="file"`. */
  @property({ type: Boolean }) multiple = false;
  /** Native `inputmode` hint. */
  @property({ type: String }) inputmode: string | null = null;
  /** Native `enterkeyhint` for virtual keyboards. */
  @property({ type: String }) enterkeyhint: string | null = null;
  /** Native `pattern` validation regex. */
  @property({ type: String }) pattern: string | null = null;
  /** Native minimum string length. */
  @property({ type: Number }) minlength: number | null = null;
  /** Native maximum string length. */
  @property({ type: Number }) maxlength: number | null = null;
  /** ID of a `<datalist>` to associate. */
  @property({ type: String }) list: string | null = null;
  /** Native `size` attribute (character width) for text inputs. */
  @property({ type: Number }) nativeSize: number | null = null;
  /** Focuses the control on connect. */
  @property({ type: Boolean }) override autofocus = false;
  /** Enables capture on file inputs. */
  @property({ type: Boolean }) capture = false;
  /** Set `success` once the app accepted the value; any edit sets it back to `idle`. */
  @property({ type: String, reflect: true }) status: VuInputStatus = "idle";
  /** Text beside the tick; empty uses a default. */
  @property({ type: String }) successMessage = "";
  /** Accessible name when no visible label is present. */
  @property({ type: String }) override ariaLabel = "";
  /** IDs of light-DOM elements that label the control. */
  @property({ type: String }) ariaLabelledby: string | null = null;
  /** Shows validation affordances after interaction. */
  @property({ type: Boolean, reflect: true }) validationActive = false;
  /** Reflects validation failure state. */
  @property({ type: Boolean, reflect: true }) invalid = false;

  @state() private _selectedFileName = "";
  @state() private _selectedFiles: File[] = [];
  @state() private _selectedFileCount = 0;
  @state() private _totalFileSize = 0;
  @state() private _showPassword = false;
  @state() validationErrors: string[] = [];

  @query("input, textarea") private _nativeControl?: HTMLInputElement | HTMLTextAreaElement;

  readonly _validation = new FieldValidationController(this, "vu-inp");
  /** Watches the consumer's `<datalist>` so the shadow mirror stays live. */
  private _listObserver: MutationObserver | null = null;
  private _listSource: HTMLDataListElement | null = null;
  private static _idCounter = 0;
  private _inputId = `vu-inp-${VuInput._idCounter++}`;

  constructor() {
    super();
    unshadowFormControlFields(this);
  }

  /** Host `aria-label` names the inner control (the `ariaLabel` prop maps to `arialabel`); native `id` prefixes inner ids. */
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
    /* `<vu-input defaultvalue="…">` without a `value`: start from the default, like native. */
    if (!this.hasUpdated && (this.value == null || this.value === "") && this.defaultValue) {
      this.value = this.defaultValue;
    }
    /* A password must not land in the reflected `defaultvalue` attribute. */
    this.captureDefaultValue(String(this.value ?? ""), this.type === "password");
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this._observeList(null);
  }

  override firstUpdated(_changed: PropertyValues<this>): void {
    super.firstUpdated(_changed);
    this.syncFormValue();
    this.syncValidity();
  }

  override willUpdate(changed: PropertyValues<this>): void {
    super.willUpdate(changed);
    settleFieldStatus(this, changed);
    if (changed.has("disabled")) {
      if (this.disabled) {
        this.setAttribute("aria-disabled", "true");
      } else {
        this.removeAttribute("aria-disabled");
      }
    }
    if (changed.has("value") && this.type === "file") {
      if (this.value == null || String(this.value).trim() === "") {
        this._resetFileState();
      } else if (!this._selectedFileName) {
        this._selectedFileName = String(this.value);
      }
    }
  }

  override updated(changed: PropertyValues<this>): void {
    super.updated(changed);
    if (justAccepted(this, changed)) drawMark(this.renderRoot);
    this._observeList(this._resolveDatalist());
    this._applyLabelledByElements();
    const flags = changed as Map<PropertyKey, unknown>;
    if (
      flags.has("value") ||
      flags.has("_selectedFiles") ||
      flags.has("_selectedFileName") ||
      flags.has("type") ||
      flags.has("multiple") ||
      flags.has("name") ||
      flags.has("disabled")
    ) {
      this.syncFormValue();
    }
    if (
      flags.has("value") ||
      flags.has("_selectedFiles") ||
      flags.has("validationErrors") ||
      flags.has("required") ||
      flags.has("disabled") ||
      flags.has("readonly") ||
      flags.has("type") ||
      flags.has("pattern") ||
      flags.has("minlength") ||
      flags.has("maxlength") ||
      flags.has("min") ||
      flags.has("max") ||
      flags.has("step")
    ) {
      this.syncValidity();
    }
  }

  /** Recomputes validation messages; returns true when valid. */
  validateInput(): boolean {
    return this._validation.validate(this._fieldValidators(), {
      syncValidity: () => this.syncValidity(),
    });
  }

  /** Clears the value and emits `vu-clear`. */
  clear(): void {
    if (this.disabled || this.readonly) return;
    const previous = emittedInputValue(this.type, this.value);
    this._resetValueState();
    this._validation.activate();
    this._writeNativeValue();
    this.validateInput();
    this.syncFormValue();
    this.syncValidity();
    const next = emittedInputValue(this.type, this.value);
    emitInputChange(this, { value: next, previous });
    emitInputClear(this, { value: next });
  }

  override focus(options?: FocusOptions): void {
    this._nativeControl?.focus(options);
  }

  protected override getFormValue(): string | File | FormData | null {
    if (!this.name) return null;
    if (this.type === "file") {
      if (!this._selectedFiles.length) return null;
      if (this.multiple) {
        const fd = new FormData();
        for (const file of this._selectedFiles) fd.append(this.name, file);
        return fd;
      }
      return this._selectedFiles[0] ?? null;
    }
    return this.value == null ? "" : String(this.value);
  }

  protected override setValueFromFormState(formState: FormState): void {
    if (typeof formState === "string") {
      this.value = formState;
      return;
    }
    this._resetFileState();
    this.value = "";
  }

  protected override getValidityAnchor(): HTMLElement | undefined {
    return this._nativeControl;
  }

  protected override isEmpty(): boolean {
    if (this.type === "file") return this._selectedFiles.length === 0;
    return this.value == null || String(this.value).trim() === "";
  }

  protected override getCustomErrorMessage(): string {
    return this.validationErrors[0] ?? "";
  }

  /**
   * Native constraints (`pattern`, `minlength`/`maxlength`, `min`/`max`/`step`,
   * `type=email|url`) live on the shadow control, which no form owns — copy its
   * verdict to the host so `form.checkValidity()` / submit honour them.
   * `valueMissing` is left to the base `required` check.
   */
  protected override validateForForm(): string {
    if (this.type === "file" || this.readonly) return "";
    const native = this._nativeControl;
    if (!native) return "";
    let failed: boolean;
    let nativeMessage = "";
    try {
      /* Some engines (jsdom's number/range checks) throw while computing validity —
         treat that as "no native verdict" rather than crashing the update. */
      const validity = native.validity;
      if (!validity || validity.valid) return "";
      failed =
        validity.typeMismatch ||
        validity.patternMismatch ||
        validity.tooShort ||
        validity.tooLong ||
        validity.rangeUnderflow ||
        validity.rangeOverflow ||
        validity.stepMismatch ||
        validity.badInput;
      if (failed) nativeMessage = native.validationMessage;
    } catch {
      return "";
    }
    if (!failed) return "";
    return (
      nativeMessage ||
      msg("Please enter a valid value.", {
        desc: "Fallback validation message when a native input constraint fails.",
      })
    );
  }

  protected override getNativeControl(): HTMLElement | null {
    return this._nativeControl ?? null;
  }

  protected override onNativeValueMutated(
    native: HTMLInputElement | HTMLTextAreaElement | null,
  ): void {
    if (this.type !== "file") {
      this.value = native?.value ?? "";
    }
    this.validateInput();
  }

  protected override getValidationValue(): string | File[] {
    if (this.type === "file") return this._selectedFiles;
    return String(this.value ?? "");
  }

  protected override onFormReset(): void {
    this.setValueFromFormState(this.type === "password" ? this.formResetValue : this.defaultValue);
    this._validation.clear();
    this._showPassword = false;
    if (this.type === "file") this._resetFileState();
  }

  private get _inputElementId(): string {
    /* SSR DOM shims leave the native `id` undefined. */
    const id = (this.id ?? "").trim();
    return id ? `${id}-input` : this._inputId;
  }

  /** Resolves an IDREF in the host's tree (the shadow control cannot see light-DOM ids). */
  private _resolveIdRef(id: string): Element | null {
    const root = this.getRootNode() as Document | ShadowRoot;
    return typeof root.getElementById === "function" ? root.getElementById(id) : null;
  }

  private _resolveDatalist(): HTMLDataListElement | null {
    const id = this.list?.trim();
    if (!id || this.type === "textarea" || this.type === "file") return null;
    const el = this._resolveIdRef(id);
    return el instanceof HTMLDataListElement ? el : null;
  }

  private _observeList(source: HTMLDataListElement | null): void {
    if (source === this._listSource) return;
    this._listObserver?.disconnect();
    this._listObserver = null;
    this._listSource = source;
    if (!source || typeof MutationObserver === "undefined") return;
    this._listObserver = new MutationObserver(() => this.requestUpdate());
    this._listObserver.observe(source, {
      childList: true,
      subtree: true,
      attributes: true,
      characterData: true,
    });
  }

  private _listOptions(
    source: HTMLDataListElement | null,
  ): Array<{ value: string; label: string | null }> {
    if (!source) return [];
    return Array.from(source.options).map((o) => ({
      value: o.value,
      label: o.hasAttribute("label") || o.textContent?.trim() ? o.label : null,
    }));
  }

  private _labelledByTargets(): Element[] {
    const ids = (this.ariaLabelledby ?? "").split(/\s+/).filter(Boolean);
    const out: Element[] = [];
    for (const id of ids) {
      const el = this._resolveIdRef(id);
      if (el) out.push(el);
    }
    return out;
  }

  private static get _supportsAriaElementRefs(): boolean {
    return typeof Element !== "undefined" && "ariaLabelledByElements" in Element.prototype;
  }

  /** `aria-labelledby` across the shadow boundary: element references where supported. */
  private _applyLabelledByElements(): void {
    if (!VuInput._supportsAriaElementRefs) return;
    const native = this._nativeControl as
      | ((HTMLInputElement | HTMLTextAreaElement) & { ariaLabelledByElements: Element[] | null })
      | undefined;
    if (!native) return;
    const targets = this._labelledByTargets();
    native.ariaLabelledByElements = targets.length ? targets : null;
  }

  /** Text fallback for `ariaLabelledby` when element references are unsupported. */
  private get _labelledByText(): string {
    if (VuInput._supportsAriaElementRefs) return "";
    return this._labelledByTargets()
      .map((el) => (el.textContent ?? "").replace(/\s+/g, " ").trim())
      .filter(Boolean)
      .join(" ");
  }

  private get _hasLabel(): boolean {
    return slotOrPropVisible(this, "label", this.label);
  }

  private get _startFilled(): boolean {
    return hasLightChildrenInSlot(this, "start");
  }

  private get _endFilled(): boolean {
    return hasLightChildrenInSlot(this, "end");
  }

  private get _inputAriaLabel(): string | typeof nothing {
    /* Like native naming, `aria-labelledby` wins over everything else. */
    const labelledBy = this._labelledByText;
    if (labelledBy) return labelledBy;
    if (this._hasLabel) return nothing;
    const label =
      this.ariaLabel.trim() ||
      this.getAttribute("aria-label")?.trim() ||
      this.externalLabelText() ||
      "";
    return label ? label : nothing;
  }

  /** External `<label for>`: focus the field (file inputs open the picker like a native label). */
  protected override onLabelActivation(_event: MouseEvent): void {
    if (this.type === "file" && !this.readonly) {
      this._nativeControl?.click();
      return;
    }
    this._nativeControl?.focus();
  }

  private get _ariaDescribedBy(): string | typeof nothing {
    const ids = this._validation.ariaDescribedBy();
    return ids ? ids : nothing;
  }

  private get _isInvalid(): boolean {
    return this._validation.showError || (this.validationActive && this.invalid);
  }

  private get _showClear(): boolean {
    return (
      this.clearable &&
      !this.disabled &&
      !this.readonly &&
      (Boolean(this.value && String(this.value).length) ||
        Boolean(this._selectedFileName) ||
        this._selectedFileCount > 0)
    );
  }

  private _fieldValidators(): FieldValidator[] {
    return [
      requiredFieldValidator(
        this.required,
        () => this.isEmpty(),
        this.requiredMessage || "This field is required.",
      ),
      customFieldValidator(() => this.validateForForm()),
    ];
  }

  private _resetFileState(): void {
    this._selectedFileName = "";
    this._selectedFiles = [];
    this._selectedFileCount = 0;
    this._totalFileSize = 0;
    /* Clear the native selection too, or re-picking the same file fires no `change`. */
    if (this.type === "file" && this._nativeControl) this._nativeControl.value = "";
  }

  /** Validation reads the native control, which gets a new `value` only on the next render. */
  private _writeNativeValue(): void {
    if (this.type === "file" || !this._nativeControl) return;
    this._nativeControl.value = String(this.value ?? "");
  }

  private _resetValueState(): void {
    this.value = "";
    this._resetFileState();
    this._showPassword = false;
  }

  private _emitValueChange(previous: string | number): void {
    const next = emittedInputValue(this.type, this.value);
    if (next === previous) return;
    emitInputChange(this, { value: next, previous });
  }

  private _commitInput = (event: Event): void => {
    if (this.disabled || this.readonly) {
      event.preventDefault();
      return;
    }
    const target = event.target as HTMLInputElement | HTMLTextAreaElement;
    const previous = emittedInputValue(this.type, this.value);
    this.value = target.value;
    this.syncFormValue();
    this.validateInput();
    /* The native `input` event is composed and already reaches the host — no re-emit. */
    this._emitValueChange(previous);
  };

  /** Enter in a single-line field: implicit submission of the native owner form. */
  private _onTextKeydown = (event: KeyboardEvent): void => {
    if (event.key !== "Enter" || isComposingKey(event) || event.defaultPrevented) return;
    if (this.disabled) return;
    submitOnEnter(event, this, () => this.internals.form ?? this.closest("form"));
  };

  private _onFocus = (event: Event): void => {
    event.stopPropagation();
    this.reemitNativeEvent("focus", event);
  };

  private _onBlur = (event: Event): void => {
    event.stopPropagation();
    this._validation.activate();
    this.validateInput();
    this.reemitNativeEvent("blur", event);
  };

  private _onFileChange = (event: Event): void => {
    if (this.disabled || this.readonly) return;
    const input = event.target as HTMLInputElement;
    const files = input.files ? Array.from(input.files) : [];
    if (!files.length) {
      this.value = "";
      this._resetFileState();
      this.validateInput();
      return;
    }
    this._selectedFiles = files;
    this._selectedFileName = fileListLabel(files);
    this._selectedFileCount = files.length;
    this._totalFileSize = sumFileSizes(files);
    this.value = this._selectedFileName;
    this.syncFormValue();
    this.validateInput();
    this.reemitNativeEvent("change", event);
    emitInputFile(this, {
      files,
      fileName: this._selectedFileName,
      totalSize: this._totalFileSize,
      fileCount: this._selectedFileCount,
    });
  };

  private _onFileKeydown = (event: KeyboardEvent): void => {
    if (event.key === "Enter" && this.type === "file") {
      event.preventDefault();
      this._nativeControl?.click();
    }
  };

  private _onClear = (event: Event): void => {
    event.stopPropagation();
    this.clear();
    /* The clear button fades out once the value is empty (and leaves focus order) — keep focus in the field. */
    this._nativeControl?.focus();
  };

  private _onTogglePassword = (event: Event): void => {
    event.stopPropagation();
    this._showPassword = !this._showPassword;
  };

  private _onIncrement = (event: Event): void => {
    event.stopPropagation();
    this._stepNumber(1);
  };

  private _onDecrement = (event: Event): void => {
    event.stopPropagation();
    this._stepNumber(-1);
  };

  private _stepNumber(direction: 1 | -1): void {
    if (this.disabled || this.readonly) return;
    const previous = emittedInputValue(this.type, this.value);
    const next = stepInputNumber(this.value, this.step, this.min, this.max, direction);
    if (next == null) return;
    this.value = next;
    this._writeNativeValue();
    this.validateInput();
    this.syncFormValue();
    this._emitValueChange(previous);
    this._nativeControl?.focus({ preventScroll: true });
  }

  private _onNumberPointerDown = (event: Event): void => {
    event.preventDefault();
    event.stopPropagation();
    this._nativeControl?.focus({ preventScroll: true });
  };

  private get _opensNativePicker(): boolean {
    return (
      this.type === "date" ||
      this.type === "time" ||
      this.type === "week" ||
      this.type === "month" ||
      this.type === "datetime-local"
    );
  }

  private _onContainerClick = (event: Event): void => {
    if (this.disabled) return;
    const target = event.target as HTMLElement;
    if (target.closest(".input-action, .number-stepper, .input-affix[interactive]")) {
      return;
    }
    this._nativeControl?.focus();
    if (this._opensNativePicker && !this.readonly) {
      this.showPicker();
    }
  };

  /** Slotted content that gets a key has the focus: a button there handles Enter and Space itself. */
  private _isFromSlot(event: KeyboardEvent): boolean {
    return (event.target as Node).getRootNode() !== this.shadowRoot;
  }

  private _onContainerKeydown = (event: KeyboardEvent): void => {
    if (this.disabled || (event.key !== "Enter" && event.key !== " ")) return;
    if (this._isFromSlot(event)) return;
    const target = event.target as HTMLElement;
    if (
      target === this._nativeControl ||
      target.closest(".input-action, .number-stepper, .input-affix[interactive]")
    ) {
      return;
    }
    event.preventDefault();
    this._onContainerClick(event);
  };

  private _onAffixActivate = (_side: "start" | "end", event: Event): void => {
    event.stopPropagation();
    if (this.type === "file") {
      this._nativeControl?.click();
      return;
    }
    if (this._opensNativePicker) {
      this.showPicker();
    }
  };

  private _onAffixKeydown = (side: "start" | "end", event: KeyboardEvent): void => {
    if ((event.key !== "Enter" && event.key !== " ") || this._isFromSlot(event)) return;
    event.preventDefault();
    this._onAffixActivate(side, event);
  };

  private get _renderHost(): InputRenderHost {
    const datalist = this._resolveDatalist();
    return {
      type: this.type,
      value: this.value,
      placeholder: this.placeholder,
      label: this.label,
      hint: this.hint,
      loading: this.loading,
      status: this.status,
      successMessage: this.successMessage,
      disabled: this.disabled,
      readonly: this.readonly,
      required: this.required,
      clearable: this.clearable,
      showNumberButtons: this.showNumberButtons,
      showPasswordToggle: this.showPasswordToggle,
      showPassword: this._showPassword,
      rows: this.rows,
      resizable: this.resizable,
      accept: this.accept,
      multiple: this.multiple,
      step: this.step,
      min: this.min,
      max: this.max,
      autocapitalize: this.autocapitalize,
      autocomplete: this.autocomplete,
      spellcheck: this.spellcheck,
      dir: this.dir,
      inputmode: this.inputmode,
      enterkeyhint: this.enterkeyhint,
      pattern: this.pattern,
      minlength: this.minlength,
      maxlength: this.maxlength,
      listId: datalist ? `${this._inputElementId}-list` : null,
      listOptions: this._listOptions(datalist),
      nativeSize: this.nativeSize,
      autofocus: this.autofocus,
      capture: this.capture,
      ariaLabel: this.ariaLabel,
      selectedFileName: this._selectedFileName,
      totalFileSize: this._totalFileSize,
      selectedFileCount: this._selectedFileCount,
      validationErrors: this.validationErrors,
      inputElementId: this._inputElementId,
      hasLabel: this._hasLabel,
      startFilled: this._startFilled,
      endFilled: this._endFilled,
      showHint: this._validation.showHint,
      showError: this._validation.showError,
      hintId: this._validation.hintId,
      errorId: this._validation.errorId,
      ariaDescribedBy: this._ariaDescribedBy,
      inputAriaLabel: this._inputAriaLabel,
      isInvalid: this._isInvalid,
      isFileInput: this.type === "file",
      isTextarea: this.type === "textarea",
      isSearch: this.type === "search",
      isPassword: this.type === "password",
      isNumberInput: this.type === "number",
      isPickerType: this._opensNativePicker,
      showFileInfo: this.type === "file" && this._totalFileSize > 0,
      clearAvailable: this.clearable && !this.disabled && !this.readonly,
      showClear: this._showClear,
      fileSizeLabel: formatInputFileSize(this._totalFileSize),
      onContainerClick: this._onContainerClick,
      onContainerKeydown: this._onContainerKeydown,
      onInput: this._commitInput,
      onTextKeydown: this._onTextKeydown,
      onFocus: this._onFocus,
      onBlur: this._onBlur,
      onFileChange: this._onFileChange,
      onFileKeydown: this._onFileKeydown,
      onClear: this._onClear,
      onTogglePassword: this._onTogglePassword,
      onIncrement: this._onIncrement,
      onDecrement: this._onDecrement,
      onAffixActivate: this._onAffixActivate,
      onAffixKeydown: this._onAffixKeydown,
      onNumberPointerDown: this._onNumberPointerDown,
    };
  }

  override render() {
    return html`${renderInput(this._renderHost)}`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "vu-input": VuInput;
  }
}
