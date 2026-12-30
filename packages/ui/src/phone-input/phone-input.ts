import { html, nothing, type PropertyValues, type TemplateResult } from "lit";
import { localized } from "@lit/localize";
import { customElement, property, query, state } from "lit/decorators.js";
import { classMap } from "lit/directives/class-map.js";
import { live } from "lit/directives/live.js";
import { when } from "lit/directives/when.js";
import { FormControlBase, type FormState } from "../internals/form/form-control-base.js";
import { FieldValidationController } from "../internals/form/field-validation-controller.js";
import {
  customFieldValidator,
  requiredFieldValidator,
} from "../internals/form/field-validation.js";
import { renderFieldErrors, renderFieldHint } from "../internals/form/field-validation-render.js";
import { unshadowFormControlFields } from "../internals/form/unshadow-fields.js";
import { PopoverController } from "../internals/controllers/popover-controller.js";
import { OVERLAY_PRESET_DEFAULTS } from "../internals/controllers/popover-presets.js";
import { captureSwap } from "../internals/utils/content-swap.js";
import { withComponentPresets } from "../internals/controllers/preset-controller.js";
import { ICONS } from "../internals/icon.js";
import { isComposingKey } from "../internals/utils/composition.js";
import { getLocale, msg, str } from "../internals/utils/localize.js";
import { slotOrPropVisible } from "../internals/utils/slot.js";
import { pointerMoved } from "../internals/utils/pointer-moved.js";
import { VuIcon } from "../icon/icon.js";
import { submitOnEnter } from "../input/internals/input-implicit-submit.js";
import { MAX_DIGITS, phoneCountry, type PhoneCountry } from "./internals/phone-countries.js";
import {
  countryFlag,
  countryName,
  countryOptions,
  searchCountries,
  type CountryOption,
} from "./internals/phone-country-list.js";
import {
  caretAfterDigits,
  formatNational,
  isPossibleNumber,
  onlyDigits,
  readPhoneEdit,
  resolveInternational,
  significantDigits,
} from "./internals/phone-number.js";
import { phoneInputStyles } from "./phone-input.style.js";
import type {
  VuPhoneInputAdapter,
  VuPhoneInputChangeDetail,
  VuPhoneInputSize,
} from "./phone-input.types.js";

export type {
  VuPhoneInputAdapter,
  VuPhoneInputChangeDetail,
  VuPhoneInputInvalidDetail,
  VuPhoneInputSize,
} from "./phone-input.types.js";

/** Validator signature for `validations` (inherited from the form control base). */
export type { VuFormValidation } from "../internals/form/form-control-base.js";

/** `"US, CA"` in markup, an array from code. */
const countryListConverter = {
  fromAttribute: (raw: string | null): string[] => raw?.split(/[\s,]+/).filter(Boolean) ?? [],
};

const PAGE_STEP = 8;

/**
 * @element vu-phone-input
 *
 * @summary A phone input component with a country picker, grouping as you type, and E.164 values.
 *
 * @status stable
 * @since 0.1.0
 *
 * @documentation https://velkinui.com/docs/components/phone-input
 * @dependency vu-icon
 *
 * @uiVModel value vu-change detail=value
 *
 * @slot label - Rich label; wins over the string `label`.
 * @slot hint - Rich helper text; wins over the string `hint`.
 * @slot error - Replaces the default validation messages.
 *
 * @property {string} value - The number in E.164 (`+447911123456`). Setting it also picks the country; a number in another form is brought to E.164. Default: `""`.
 * @property {string} country - Selected country, ISO 3166-1 alpha-2. Changes when the user picks one, or types or pastes a number that starts with `+`. Default: `""` (see `defaultCountry`).
 * @property {string} defaultCountry - Country to start with when neither `value` nor `country` gives one. Default: the usual country of the active language.
 * @property {string[]} countries - Only these countries can be chosen; empty offers all. In markup a list such as `"US, CA"`. Default: `[]`.
 * @property {string[]} preferredCountries - Shown first in the list. In markup a list such as `"US, CA"`. Default: `[]`.
 * @property {VuPhoneInputAdapter | null} adapter - Plugs in a phone library for grouping, parsing and validation. The built-in table only groups common countries and checks the length. Default: `null`.
 * @property {boolean} hideFlags - Shows the country code instead of a flag emoji. Default: `false`.
 * @property {VuPhoneInputSize} size - Field scale. Default: `"md"`.
 * @property {boolean} block - Stretches the field to the container width. Default: `false`.
 * @property {string} placeholder - Text shown while the number is empty. Default: `""`.
 * @property {string} autocomplete - Autofill token of the number input. Default: `"tel"`.
 * @property {string} label - Plain label. Default: `""`.
 * @property {string} hint - Plain helper text. Default: `""`.
 * @property {string} ariaLabel - Accessible name when there is no visible label.
 * @property {string} name - Form field name; the E.164 value is submitted. Default: `""`.
 * @property {string} defaultValue - Value restored by a form reset. HTML attribute is `defaultvalue`.
 * @property {string | null} formId - ID of an external `<form>`; HTML attribute is `formid`. Default: `null`.
 * @property {boolean} required - Needs a number before the form can submit. Default: `false`.
 * @property {string} requiredMessage - Message when `required` fails.
 * @property {boolean} disabled - Non-interactive state. Default: `false`.
 * @property {boolean} readonly - Focusable and submitted, not editable. Default: `false`.
 * @property {VuFormValidation[]} validations - Custom validators; each gets the E.164 value.
 * @property {boolean} showErrors - Renders validation errors below the field. Default: `false`.
 * @property {boolean} validationActive - Shows validation after activation. Default: `false`.
 * @property {boolean} invalid - Reflects the last validation run. Default: `false`.
 *
 * @csspart field - Column with the label, the field, the hint and the error.
 * @csspart label - The label.
 * @csspart container - The field box.
 * @csspart country - The country button (plain text when only one country is offered).
 * @csspart flag - A flag emoji.
 * @csspart input - The number input.
 * @csspart panel - The country picker.
 * @csspart search - The search box in the picker.
 * @csspart list - The scrolling country list.
 * @csspart option - One country.
 * @csspart no-results - Shown when the search finds nothing.
 * @csspart hint - Helper text region.
 * @csspart error-message - Validation error region.
 * @csspart error-line - One validation message.
 *
 * @cssproperty --phone-input-panel-inline-size - Smallest width of the country picker. Default: `20rem`.
 * @cssproperty --phone-input-panel-max-height - Tallest the country list gets before it scrolls.
 *
 * @fires {CustomEvent<VuPhoneInputChangeDetail>} vu-input - Fired on every edit of the number and when the country changes.
 * @fires {CustomEvent<VuPhoneInputChangeDetail>} vu-change - Fired when an edit is committed (Enter or leaving the field) and when a country is picked.
 * @fires {CustomEvent<VuPhoneInputInvalidDetail>} vu-invalid - Fired when validation messages are recomputed.
 *
 * @method clear Empties the field, also a lone "0" or "+" that is no value yet; fires no event.
 * @method validateInput Runs the validators; true when the number is valid.
 */
@customElement("vu-phone-input")
@localized()
@withComponentPresets
export class VuPhoneInput extends FormControlBase {
  private static _idCounter = 0;

  static override styles = phoneInputStyles;

  static dependencies: Record<string, CustomElementConstructor> = { "vu-icon": VuIcon };

  /** The number in E.164; empty without digits. */
  @property({ type: String }) value = "";
  /** Selected country, ISO 3166-1 alpha-2. */
  @property({ type: String }) country = "";
  /** Country to start with; empty uses the one of the active language. */
  @property({ type: String }) defaultCountry = "";
  /** Countries that can be chosen; empty offers all. */
  @property({ converter: countryListConverter }) countries: string[] = [];
  /** Countries shown first in the list. */
  @property({ converter: countryListConverter }) preferredCountries: string[] = [];
  /** Plugs in a phone library for grouping, parsing and validation. */
  @property({ attribute: false }) adapter: VuPhoneInputAdapter | null = null;
  /** Shows the country code instead of a flag emoji. */
  @property({ type: Boolean, reflect: true }) hideFlags = false;
  /** Field scale. */
  @property({ type: String, reflect: true }) size: VuPhoneInputSize = "md";
  /** Stretches the field to the container width. */
  @property({ type: Boolean, reflect: true }) block = false;
  /** Text shown while the number is empty. */
  @property({ type: String }) placeholder = "";
  /** Autofill token of the number input. */
  @property({ type: String }) autocomplete = "tel";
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
  /** What the number input shows: grouped national digits, or `+…` until the country is known. */
  @state() private _text = "";
  /** The list is built on first open and then kept, so it can animate out. */
  @state() private _listBuilt = false;
  @state() private _open = false;
  @state() private _query = "";
  @state() private _active = 0;

  @query('[part="input"]') private _input!: HTMLInputElement | null;
  @query("button.country") private _trigger!: HTMLButtonElement | null;
  @query(".panel") private _panel!: HTMLElement | null;
  @query(".container") private _container!: HTMLElement | null;

  private readonly _id = `vu-phone-input-${VuPhoneInput._idCounter++}`;
  private readonly _validation = new FieldValidationController(this, "vu-phone-input");
  /** Value and country this field wrote itself: `_text` already matches them. */
  private _ownValue: string | null = "";
  private _ownCountry = "";
  private _committed = "";
  /** Country a form reset goes back to. */
  private _initialCountry = "";
  /** After a pick the focus goes on to the number, not back to the button. */
  private _picked = false;

  private readonly _popover: PopoverController = new PopoverController(this, {
    getAnchor: () => this._container,
    getPopover: () => this._panel,
    cssVarLeft: "--phone-input-anchor-left",
    cssVarTop: "--phone-input-anchor-top",
    cssVarWidth: "--phone-input-anchor-width",
    getPlacement: () => "bottom",
    getAlign: () => "start",
    getGap: () => 6,
    getPadding: () => 8,
    getMatchAnchorWidth: () => true,
    getMaxWidthToViewport: () => true,
    getFlip: () => true,
    getCloseOnEscape: () => true,
    getCloseOnOutside: () => true,
    getRestoreFocusOnClose: () => !this._picked,
    preset: OVERLAY_PRESET_DEFAULTS.menu,
    dialog: {
      getTrigger: () => this._trigger,
      getLabel: () => this._pickerLabel,
      getInitialFocus: () => this._panel?.querySelector("input") ?? null,
    },
    onOpenChange: (open) => {
      this._open = open;
    },
  });

  /** Host `aria-label` names the number input (the `ariaLabel` prop maps to `arialabel`). */
  static override get observedAttributes(): string[] {
    return [...super.observedAttributes, "aria-label"];
  }

  constructor() {
    super();
    unshadowFormControlFields(this);
  }

  // ---- Countries

  private _codes(list: string[]): string[] {
    const codes = (Array.isArray(list) ? list : []).map((code) => phoneCountry(String(code))?.code);
    return [...new Set(codes.filter((code): code is string => !!code))];
  }

  private readonly _isAllowed = (code: string): boolean => {
    const allowed = this._codes(this.countries);
    return !allowed.length || allowed.includes(code);
  };

  /** Country to use when `country` is empty, unknown or not offered. */
  private _fallbackCountry(): string {
    let region = "";
    try {
      region = new Intl.Locale(getLocale()).maximize().region ?? "";
    } catch {
      /* Unknown locale: the next candidates decide. */
    }
    const candidates = [
      this.defaultCountry,
      ...this._codes(this.preferredCountries).slice(0, 1),
      region,
      ...this._codes(this.countries),
      "US",
    ];
    for (const candidate of candidates) {
      const code = phoneCountry(candidate)?.code;
      if (code && this._isAllowed(code)) return code;
    }
    return "US";
  }

  private get _selected(): PhoneCountry {
    return phoneCountry(this.country) ?? phoneCountry("US")!;
  }

  /** All offered countries, preferred ones first, and how many of those lead the list. */
  private get _options(): { list: CountryOption[]; preferred: number } {
    const offered = countryOptions(getLocale()).filter(({ code }) => this._isAllowed(code));
    if (this._query.trim()) return { list: searchCountries(offered, this._query), preferred: 0 };
    const first = this._codes(this.preferredCountries)
      .map((code) => offered.find((option) => option.code === code))
      .filter((option): option is CountryOption => !!option);
    const rest = offered.filter((option) => !first.includes(option));
    return { list: [...first, ...rest], preferred: rest.length ? first.length : 0 };
  }

  private get _pickerLabel(): string {
    return msg("Country", { desc: "vu-phone-input: name of the country picker" });
  }

  // ---- Number

  private _format(digits: string, country: PhoneCountry): string {
    const custom = digits && this.adapter?.format?.(digits, country.code);
    /* The caret is placed by counting digits, so a format that changes them cannot be used. */
    if (custom && onlyDigits(custom) === digits) return custom;
    return formatNational(country, digits);
  }

  /** E.164 value of `_text`, and whether it is complete. */
  private _compute(): { value: string; valid: boolean } {
    const digits = onlyDigits(this._text);
    if (!digits) return { value: "", valid: false };
    /* An unknown or unavailable calling code. */
    if (this._text.startsWith("+")) return { value: `+${digits}`, valid: false };
    const country = this._selected;
    const national =
      this.adapter?.parse?.(this._text, country.code)?.national ??
      significantDigits(country, digits);
    if (!national) return { value: "", valid: false };
    const value = `+${country.dial}${national}`;
    const valid =
      this.adapter?.validate?.(value, country.code) ?? isPossibleNumber(country, national);
    return { value, valid };
  }

  /** Country and national digits of an international number; `null` while they cannot be told. */
  private _resolve(digits: string): { country: PhoneCountry; national: string } | null {
    const parsed = this.adapter?.parse?.(`+${digits}`, this.country);
    const country = parsed?.country ? phoneCountry(parsed.country) : undefined;
    if (parsed && country && this._isAllowed(country.code)) {
      return { country, national: parsed.national };
    }
    return resolveInternational(digits, this.country, this._isAllowed);
  }

  /** Shows a number set from outside. */
  private _readValue(): void {
    const digits = onlyDigits(this.value);
    if (!this.value.trim().startsWith("+")) {
      this._text = this._format(digits, this._selected);
      return;
    }
    const hit = this._resolve(digits);
    if (hit) this.country = hit.country.code;
    this._text = hit ? this._format(hit.national, hit.country) : `+${digits}`;
  }

  /** Brings a number set from outside to E.164, the form it is submitted in. */
  private _normalizeValue(): void {
    if (onlyDigits(this.value)) this.value = this._compute().value || this.value;
  }

  // ---- Lifecycle

  private get _hasLabel(): boolean {
    return slotOrPropVisible(this, "label", this.label);
  }

  /** Name for assistive tech when no label is visible. */
  private get _name(): string {
    return (
      this.ariaLabel.trim() ||
      this.getAttribute("aria-label")?.trim() ||
      this.externalLabelText() ||
      msg("Phone number", { desc: "Accessible name for a phone input without a label." })
    );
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
    if (this._open) this._popover.closePopover("api");
  }

  override willUpdate(changed: PropertyValues<this>): void {
    super.willUpdate(changed);
    this.value ??= "";
    const known = phoneCountry(this.country ?? "")?.code;
    this.country = known && this._isAllowed(known) ? known : this._fallbackCountry();
    if (!this.hasUpdated) this._initialCountry = this.country;
    else if (this.country !== this._paintedCountry) {
      const box = this.renderRoot.querySelector<HTMLElement>(".country .flag-box");
      this._playFlag = box ? captureSwap(box) : null;
    }
    this._paintedCountry = this.country;

    const newValue = this.value !== this._ownValue;
    if (newValue) {
      this._readValue();
      this._normalizeValue();
    } else if (this.country !== this._ownCountry || changed.has("adapter")) {
      /* Another country keeps the digits: they are regrouped and get its calling code. */
      if (!this._text.startsWith("+")) {
        this._text = this._format(onlyDigits(this._text), this._selected);
        this.value = this._compute().value;
      }
    }
    if (newValue || this.country !== this._ownCountry) {
      this._ownValue = this.value;
      this._ownCountry = this.country;
      this._committed = this._snapshot;
    }
  }

  private _paintedCountry = "";
  private _playFlag: (() => void) | null = null;

  override updated(changed: PropertyValues<this>): void {
    this._playFlag?.();
    this._playFlag = null;
    if (
      changed.has("value") ||
      changed.has("country") ||
      changed.has("adapter") ||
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

  override focus(options?: FocusOptions): void {
    this._input?.focus(options);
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
    return this.value;
  }

  protected override setValueFromFormState(formState: FormState): void {
    this.value = typeof formState === "string" ? formState : "";
  }

  protected override getValidityAnchor(): HTMLElement | undefined {
    return this._input ?? undefined;
  }

  protected override getNativeControl(): HTMLElement | null {
    return this._input;
  }

  protected override isEmpty(): boolean {
    return !this.value;
  }

  protected override validateForForm(): string {
    /* The text is derived in the first update; before it there is nothing to judge. */
    if (!this.value || !this.hasUpdated || this._compute().valid) return "";
    return msg("Enter a valid phone number.", {
      desc: "vu-phone-input: the number is unfinished or not valid for the country",
    });
  }

  /**
   * Empties the field, also a lone "0" or "+" that is no value yet: `value = ""` changes nothing
   * then. The country stays. Sends no event.
   */
  clear(): void {
    this.value = "";
    this._readTextAgain();
    this._validation.clear();
  }

  /** A lone "0" or "+" is no value yet, so the value alone would not bring the text back. */
  private _readTextAgain(): void {
    this._ownValue = null;
    this.requestUpdate();
  }

  protected override onFormReset(): void {
    this.country = this._initialCountry;
    super.onFormReset();
    this._readTextAgain();
    this._validation.clear();
  }

  // ---- Editing

  private get _snapshot(): string {
    return `${this.country} ${this.value}`;
  }

  private _emit(type: "vu-input" | "vu-change"): void {
    this.dispatchEvent(
      new CustomEvent<VuPhoneInputChangeDetail>(type, {
        detail: { value: this.value, country: this.country, valid: this._compute().valid },
        bubbles: true,
        composed: true,
      }),
    );
  }

  /** Takes an edit of the user and reports it when the value or the country changed. */
  private _apply(country: PhoneCountry, text: string): void {
    const before = this._snapshot;
    this.country = country.code;
    this._text = text;
    this.value = this._compute().value;
    this._ownCountry = this.country;
    this._ownValue = this.value;
    if (this._snapshot === before) return;
    this.syncFormValue();
    this.syncValidity();
    this._emit("vu-input");
  }

  private _commit = (): void => {
    if (this._snapshot === this._committed) return;
    this._committed = this._snapshot;
    this._validateNow();
    this._emit("vu-change");
  };

  private _onInput = (e: Event): void => {
    e.stopPropagation();
    const event = e as InputEvent;
    /* Rewriting the text in the middle of a composition would break it; its end comes here too. */
    if (event.isComposing) return;
    const input = e.target as HTMLInputElement;
    const edit = readPhoneEdit({
      text: input.value,
      caret: input.selectionStart ?? input.value.length,
      inputType: event.inputType,
      previous: this._text,
    });
    let country = this._selected;
    let { digits, before } = edit;
    let text: string;
    const hit = edit.international ? this._resolve(digits) : null;
    if (edit.international && !hit) {
      text = `+${digits.slice(0, MAX_DIGITS)}`;
    } else {
      if (hit) {
        country = hit.country;
        before = Math.max(0, before - (digits.length - hit.national.length));
        digits = hit.national;
      }
      digits = digits.slice(0, MAX_DIGITS - country.dial.length + country.trunk.length);
      text = this._format(digits, country);
    }
    this._apply(country, text);
    /* Written here, not on render, so the caret can be put back in the same task. */
    input.value = text;
    if (this.shadowRoot?.activeElement === input) {
      const caret = caretAfterDigits(text, before);
      input.setSelectionRange(caret, caret);
    }
    if (this.validationActive) this.validateInput();
  };

  private _onKeydown = (e: KeyboardEvent): void => {
    if (e.key !== "Enter" || isComposingKey(e)) return;
    this._commit();
    if (this.readonly) return;
    submitOnEnter(e, this, () => this.internals.form ?? this.closest("form"));
  };

  private _onContainerClick = (e: MouseEvent): void => {
    if (e.target === this._container && !this.disabled) this._input?.focus();
  };

  // ---- Country picker

  private _openList = async (): Promise<void> => {
    if (this.disabled || this.readonly || this._open) return;
    this._query = "";
    this._picked = false;
    this._listBuilt = true;
    this._active = Math.max(
      0,
      this._options.list.findIndex(({ code }) => code === this.country),
    );
    /* The panel is measured when it opens, so its rows have to be there first. */
    await this.updateComplete;
    if (!this.isConnected) return;
    this._popover.openPopover();
    this._scrollToActive(true);
  };

  private _onTriggerClick = (): void => {
    if (this._open) this._popover.closePopover("api");
    else void this._openList();
  };

  private _onTriggerKeydown = (e: KeyboardEvent): void => {
    if (e.key !== "ArrowDown" || this._open) return;
    e.preventDefault();
    void this._openList();
  };

  private _pick(option: CountryOption | undefined): void {
    if (!option) return;
    this._picked = true;
    this._popover.closePopover("api");
    const digits = this._text.startsWith("+") ? "" : onlyDigits(this._text);
    this._apply(option, this._format(digits, option));
    this._commit();
    this._input?.focus();
  }

  private _scrollToActive(center = false): void {
    const list = this._panel?.querySelector<HTMLElement>(".list");
    const row = list?.querySelector<HTMLElement>(".active");
    if (!list || !row) return;
    /* Not scrollIntoView: that would also scroll the page. */
    const top = row.offsetTop;
    const bottom = top + row.offsetHeight;
    if (center) list.scrollTop = top - (list.clientHeight - row.offsetHeight) / 2;
    else if (top < list.scrollTop) list.scrollTop = top;
    else if (bottom > list.scrollTop + list.clientHeight)
      list.scrollTop = bottom - list.clientHeight;
  }

  private _onSearchInput = (e: Event): void => {
    e.stopPropagation();
    this._query = (e.target as HTMLInputElement).value;
    this._active = 0;
    void this.updateComplete.then(() => this._scrollToActive());
  };

  private _onSearchKeydown = (e: KeyboardEvent): void => {
    if (isComposingKey(e)) return;
    const { list } = this._options;
    const step = { ArrowDown: 1, ArrowUp: -1, PageDown: PAGE_STEP, PageUp: -PAGE_STEP }[e.key];
    if (step) {
      e.preventDefault();
      this._active = Math.min(list.length - 1, Math.max(0, this._active + step));
      void this.updateComplete.then(() => this._scrollToActive());
    } else if (e.key === "Enter") {
      e.preventDefault();
      this._pick(list[this._active]);
    } else if (e.key === "Tab") {
      /* Back on the button first, so Tab goes on from there to the number. */
      this._popover.closePopover("api");
      this._trigger?.focus();
    }
  };

  // ---- Render

  private _renderFlag(code: string) {
    return this.hideFlags
      ? html`<span class="code">${code}</span>`
      : html`<span class="flag" part="flag" aria-hidden="true">${countryFlag(code)}</span>`;
  }

  private _renderCountry(): TemplateResult {
    const { code, dial } = this._selected;
    const name = countryName(code, getLocale());
    const label = msg(str`Country: ${name}, +${dial}`, {
      desc: "vu-phone-input: name of the country button, e.g. Country: France, +33",
    });
    const content = html`<span class="flag-box">${this._renderFlag(code)}</span
      ><span class="dial">+${dial}</span>`;
    if (this._codes(this.countries).length === 1) {
      return html`<span class="country" part="country" role="img" aria-label=${label}
        >${content}</span
      >`;
    }
    return html`<button
      type="button"
      class="country"
      part="country"
      aria-label=${label}
      aria-haspopup="dialog"
      aria-expanded=${this._open ? "true" : "false"}
      ?disabled=${this.disabled || this.readonly}
      @click=${this._onTriggerClick}
      @keydown=${this._onTriggerKeydown}
    >
      ${content}
      ${when(
        !this.readonly,
        () => html`<vu-icon icon=${ICONS.selectChevron} aria-hidden="true"></vu-icon>`,
      )}
    </button>`;
  }

  private _renderOption(option: CountryOption, index: number): TemplateResult {
    const selected = option.code === this.country;
    // eslint-disable-next-line lit-a11y/click-events-have-key-events -- keys go through the search box
    return html`<div
      class=${classMap({ option: true, active: index === this._active })}
      part="option"
      role="option"
      id="${this._id}-opt-${index}"
      aria-selected=${selected ? "true" : "false"}
      @click=${() => this._pick(option)}
      @pointermove=${(e: PointerEvent) => pointerMoved(e) && (this._active = index)}
    >
      ${this._renderFlag(option.code)}
      <span class="name">${option.name}</span>
      <span class="dial">+${option.dial}</span>
      ${when(selected, () => html`<vu-icon icon=${ICONS.check} aria-hidden="true"></vu-icon>`)}
    </div>`;
  }

  private _renderPanel(): TemplateResult {
    const { list, preferred } = this._options;
    const searchLabel = msg("Search countries", {
      desc: "vu-phone-input: search box in the country picker",
    });
    return html`<div class="search">
        <vu-icon icon=${ICONS.search} aria-hidden="true"></vu-icon>
        <input
          part="search"
          type="text"
          role="combobox"
          aria-expanded="true"
          aria-autocomplete="list"
          aria-controls="${this._id}-list"
          aria-activedescendant=${list.length ? `${this._id}-opt-${this._active}` : nothing}
          aria-label=${searchLabel}
          placeholder=${searchLabel}
          autocomplete="off"
          spellcheck="false"
          .value=${live(this._query)}
          @input=${this._onSearchInput}
          @change=${(e: Event) => e.stopPropagation()}
          @keydown=${this._onSearchKeydown}
        />
      </div>
      <div
        class="list"
        part="list"
        role="listbox"
        id="${this._id}-list"
        aria-label=${this._pickerLabel}
        ?hidden=${!list.length}
      >
        ${list.map(
          (option, index) =>
            html`${when(
              preferred > 0 && index === preferred,
              () => html`<div class="divider" role="presentation"></div>`,
            )}${this._renderOption(option, index)}`,
        )}
      </div>
      <div role="status">
        ${when(
          !list.length,
          () =>
            html`<div class="no-results" part="no-results">
              ${msg("No countries found", { desc: "vu-phone-input: the search has no match" })}
            </div>`,
        )}
      </div>`;
  }

  override render() {
    const { showError, showHint } = this._validation;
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
        <div class="container" part="container" @click=${this._onContainerClick}>
          ${this._renderCountry()}
          <input
            part="input"
            id="${this._id}-input"
            type="tel"
            inputmode="tel"
            dir="ltr"
            autocomplete=${this.autocomplete || "tel"}
            placeholder=${this.placeholder || nothing}
            .value=${live(this._text)}
            ?disabled=${this.disabled}
            ?readonly=${this.readonly}
            ?required=${this.required}
            aria-label=${this._hasLabel ? nothing : this._name}
            aria-invalid=${showError ? "true" : "false"}
            aria-describedby=${this._validation.ariaDescribedBy() || nothing}
            @input=${this._onInput}
            @compositionend=${this._onInput}
            @change=${(e: Event) => e.stopPropagation()}
            @blur=${this._commit}
            @keydown=${this._onKeydown}
          />
        </div>
        ${when(showHint, () =>
          renderFieldHint({ hintId: this._validation.hintId, hintText: this.hint }),
        )}
        ${when(showError, () =>
          renderFieldErrors({ errorId: this._validation.errorId, errors: this.validationErrors }),
        )}
      </div>
      <div class="panel" part="panel" popover="manual" @toggle=${this._popover.onToggle}>
        ${when(this._listBuilt, () => this._renderPanel())}
      </div>`;
    /* eslint-enable lit-a11y/click-events-have-key-events */
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "vu-phone-input": VuPhoneInput;
  }
}
