import { html, nothing, type PropertyValues } from "lit";
import { localized } from "@lit/localize";
import { customElement, property, state } from "lit/decorators.js";
import { live } from "lit/directives/live.js";
import { styleMap } from "lit/directives/style-map.js";
import { when } from "lit/directives/when.js";
import { FormControlBase, type FormState } from "../internals/form/form-control-base.js";
import { FieldValidationController } from "../internals/form/field-validation-controller.js";
import { requiredFieldValidator } from "../internals/form/field-validation.js";
import { renderFieldErrors, renderFieldHint } from "../internals/form/field-validation-render.js";
import { unshadowFormControlFields } from "../internals/form/unshadow-fields.js";
import { ICONS } from "../internals/icon.js";
import { centreFillDelays, playRatingMoment } from "./internals/rating-motion.js";
import { resolveIsRtl } from "../internals/utils/dir.js";
import { getLocale, msg, str } from "../internals/utils/localize.js";
import { slotOrPropVisible } from "../internals/utils/slot.js";
import { withComponentPresets } from "../internals/controllers/preset-controller.js";
import { VuIcon } from "../icon/icon.js";
import { ratingStyles } from "./rating.style.js";
import type { VuRatingChangeDetail, VuRatingColor, VuRatingSize } from "./rating.types.js";

export type {
  VuRatingChangeDetail,
  VuRatingColor,
  VuRatingSize,
  VuRatingValidationErrorDetail,
} from "./rating.types.js";

/** Validator signature for `validations` (inherited from the form control base). */
export type { VuFormValidation } from "../internals/form/form-control-base.js";

/**
 * @element vu-rating
 *
 * @summary A rating component with icon input, fractional read-only display, and validation.
 *
 * @status stable
 * @since 0.1.0
 *
 * @documentation https://velkinui.com/docs/components/rating
 * @dependency vu-icon
 *
 * @uiVModel value vu-change detail=value
 *
 * @slot - Text after the icons, e.g. "4.3 (128 reviews)".
 * @slot label - Rich field label; takes precedence over string `label` when assigned.
 * @slot hint - Optional helper copy (HTML); overrides string `hint` when assigned.
 * @slot error - Replaces the default messages while a validation fails.
 *
 * @property {number} value - Current rating; `0` means none. Fractions such as `4.3` fill part of an icon. Default: `0`.
 * @property {number} max - How many icons to show. Default: `5`.
 * @property {string} icon - Icon name (`prefix:name`); empty draws a star. Default: `""`.
 * @property {string} emptyIcon - Icon for the unfilled part, e.g. an outline (attribute `emptyicon`); empty draws a star outline, or `icon` in grey when that is set. Default: `""`.
 * @property {VuRatingSize} size - Icon and label scale. Default: `"md"`.
 * @property {VuRatingColor} color - Colour of the filled icons. Default: `"warning"` (amber).
 * @property {string} label - Plain-text field label above the icons; use slot="label" for markup.
 * @property {string} hint - Plain-text helper under the icons; use `slot="hint"` for markup.
 * @property {string} ariaLabel - Accessible name when there is no visible label.
 * @property {boolean} readonly - Shows the rating as one image that cannot be changed. Default: `false`.
 * @property {boolean} disabled - Blocks picking and dims the icons. Default: `false`.
 * @property {boolean} required - When true, validity fails until a rating is picked. Default: `false`.
 * @property {string} requiredMessage - Message for `valueMissing` when `required` and nothing is picked.
 * @property {string} name - Form field name. Default: `""`.
 * @property {string} defaultvalue - Value restored on `<form reset>` (`defaultvalue` attr).
 * @property {string | null} formid - External `<form>` id (`formid` attr).
 * @property {boolean} showerrors - Shows validation after activation (`showerrors` attr). Default: `false`.
 * @property {boolean} validationactive - Drives invalid styling after activation (`validationactive` attr). Default: `false`.
 * @property {boolean} invalid - True when last validation found errors (`invalid` attr). Default: `false`.
 *
 * @fires {CustomEvent<VuRatingChangeDetail>} vu-change - The user picked another rating.
 * @fires {CustomEvent<VuRatingValidationErrorDetail>} vu-invalid - When validation messages are recomputed while `validationActive`.
 *
 * @method validateInput - Runs validators and syncs validity.
 *
 * @csspart label - Field label wrapper (string `label` or `label` slot).
 * @csspart base - The icons: a radio group, or one image when `readonly`.
 * @csspart item - One icon and its hit area.
 * @csspart hint - Helper text region.
 * @csspart error-message - Region for `slot="error"` or default validation lines.
 * @csspart error-line - One default validation string when `slot="error"` is empty.
 *
 * @cssproperty --rating-size - Icon size.
 * @cssproperty --rating-gap - Space between icons.
 * @cssproperty --rating-fill - Colour of the filled icons; overrides `color`.
 * @cssproperty --rating-empty - Colour of the unfilled icons.
 */
@customElement("vu-rating")
@localized()
@withComponentPresets
export class VuRating extends FormControlBase {
  private static _idCounter = 0;

  static override styles = ratingStyles;

  static dependencies: Record<string, CustomElementConstructor> = { "vu-icon": VuIcon };

  /** Current rating; `0` means none. Fractions fill part of an icon. */
  @property({ type: Number, reflect: true }) value = 0;
  /** How many icons to show. */
  @property({ type: Number, reflect: true }) max = 5;
  /** Icon name; empty draws a star. */
  @property({ type: String }) icon = "";
  /** Icon for the unfilled part; empty follows `icon`. */
  @property({ type: String }) emptyIcon = "";
  /** Icon and label scale. */
  @property({ type: String, reflect: true }) size: VuRatingSize = "md";
  /** Colour of the filled icons. */
  @property({ type: String, reflect: true }) color: VuRatingColor = "warning";
  /** Plain field label; slotted `label` wins when it has assigned content. */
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
  /** Icon under the mouse; previews the rating a click would give. */
  @state() private _hover = 0;
  /** Fill delays of the last pick; dropped once another value or a hover preview shows. */
  private _wave: { value: number; delays: number[] } | null = null;
  /** Last filled width (%) per icon, so a part-filled icon drains from its own shape. */
  private readonly _widths: number[] = [];

  private readonly _id = `vu-rating-${VuRating._idCounter++}`;
  private readonly _validation = new FieldValidationController(this, "vu-rating");

  /** Host `aria-label` names the group (the `ariaLabel` prop maps to `arialabel`). */
  static override get observedAttributes(): string[] {
    return [...super.observedAttributes, "aria-label"];
  }

  private get _count(): number {
    const max = Math.floor(Number(this.max));
    return max >= 1 ? max : 5;
  }

  private get _current(): number {
    const value = Number(this.value);
    return Number.isFinite(value) ? Math.min(this._count, Math.max(0, value)) : 0;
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
      msg("Rating", { desc: "Accessible name for a rating input without a label." })
    );
  }

  constructor() {
    super();
    unshadowFormControlFields(this);
  }

  override attributeChangedCallback(name: string, old: string | null, value: string | null): void {
    super.attributeChangedCallback(name, old, value);
    if (name === "aria-label" && old !== value) this.requestUpdate();
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.addEventListener("invalid", this._onInvalid);
    this.captureDefaultValue(this._current > 0 ? String(this._current) : "");
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.removeEventListener("invalid", this._onInvalid);
  }

  override updated(changed: PropertyValues<this>): void {
    if (
      changed.has("value") ||
      changed.has("max") ||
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
    return [requiredFieldValidator(this.required, () => this.isEmpty(), this.requiredMessage)];
  }

  /** A blocked native submit (or `checkValidity()`) reports here. */
  private _onInvalid = (): void => {
    this._validation.validateNow(this._validators(), { syncValidity: () => this.syncValidity() });
  };

  protected override getFormValue(): FormState {
    /* Empty text, not `null`: `vu-form` would fall back to the raw `0`. */
    return this.getValidationValue() as string;
  }

  protected override setValueFromFormState(formState: FormState): void {
    const next = typeof formState === "string" ? Number(formState) : 0;
    this.value = Number.isFinite(next) ? next : 0;
  }

  protected override getValidityAnchor(): HTMLElement | undefined {
    return this.getNativeControl() ?? undefined;
  }

  protected override getValidationValue(): string | File[] {
    return this.isEmpty() ? "" : String(this._current);
  }

  protected override isEmpty(): boolean {
    return this._current === 0;
  }

  protected override getNativeControl(): HTMLElement | null {
    return this._radio(Math.max(1, Math.round(this._current)));
  }

  protected override onFormReset(): void {
    super.onFormReset();
    this._validation.clear();
  }

  private _radio(n: number): HTMLInputElement | null {
    return this.renderRoot?.querySelector<HTMLInputElement>(`input[value="${n}"]`) ?? null;
  }

  private _pick(next: number, options: { moment?: boolean } = {}): void {
    if (this.disabled || this.readonly || next === this.value) return;
    const previous = this._current;
    this._wave = options.moment
      ? { value: next, delays: centreFillDelays(this, this._count, previous, next) }
      : null;
    this.value = next;
    if (options.moment) this._play(previous, next);
    this.syncFormValue();
    this.dispatchEvent(
      new CustomEvent<VuRatingChangeDetail>("vu-change", {
        detail: { value: next },
        bubbles: true,
        composed: true,
      }),
    );
    this._validation.validateNow(this._validators(), { syncValidity: () => this.syncValidity() });
  }

  /** The signature moment after a click or tap; arrow keys and code only change the fill. */
  private _play(previous: number, next: number): void {
    const glyphs = [...this.renderRoot.querySelectorAll<HTMLElement>(".glyph")];
    playRatingMoment(glyphs, previous, next, resolveIsRtl(this));
  }

  /* A radio that is already on fires no `change`; answer the press anyway. */
  private _onClick(n: number): void {
    if (!this.disabled && n === this.value) this._play(n, n);
  }

  /* Native radios wrap from the last to the first and ignore RTL; a rating should do neither. */
  private _onKeydown = (e: KeyboardEvent): void => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const forward = resolveIsRtl(this) ? "ArrowLeft" : "ArrowRight";
    const back = resolveIsRtl(this) ? "ArrowRight" : "ArrowLeft";
    let next: number;
    if (e.key === forward || e.key === "ArrowUp") next = Math.floor(this._current) + 1;
    else if (e.key === back || e.key === "ArrowDown") next = Math.ceil(this._current) - 1;
    else if (e.key === "Home") next = 1;
    else if (e.key === "End") next = this._count;
    else return;
    e.preventDefault();
    next = Math.min(this._count, Math.max(1, next));
    this._pick(next);
    this._radio(next)?.focus();
  };

  private _onPointerOver(e: PointerEvent, n: number): void {
    if (e.pointerType === "touch" || this.disabled) return;
    this._wave = null;
    this._hover = n;
  }

  private _valueText(value: number): string {
    const shown = new Intl.NumberFormat(getLocale(), { maximumFractionDigits: 1 }).format(value);
    return msg(str`${shown} out of ${this._count}`, {
      desc: "Rating value, e.g. 4.3 out of 5.",
    });
  }

  /** `keep` leaves both layers mounted, so a rating that can change fills and drains smoothly. */
  private _renderGlyph(n: number, shown: number, keep = false) {
    const own = this.icon.trim();
    const icon = own || ICONS.rating;
    const empty = this.emptyIcon.trim() || own || ICONS.ratingEmpty;
    const fill = Math.min(1, Math.max(0, shown - (n - 1)));
    if (fill > 0) this._widths[n - 1] = fill * 100;
    const delay = this._wave?.value === this._current ? this._wave.delays[n - 1] : 0;
    return html`<span
      class="glyph"
      aria-hidden="true"
      style=${styleMap({ "--centre-fill-delay": delay ? `${delay}ms` : null })}
    >
      ${when(
        keep || fill < 1,
        () => html`<vu-icon class="empty" ?data-covered=${fill === 1} icon=${empty}></vu-icon>`,
      )}
      ${when(
        keep || fill > 0,
        () =>
          html`<span
            class="fill"
            ?data-on=${fill > 0}
            style=${styleMap({ "inline-size": `${this._widths[n - 1] ?? 100}%` })}
            ><vu-icon icon=${icon}></vu-icon
          ></span>`,
      )}
    </span>`;
  }

  private _renderImage(items: number[]) {
    const text = this._valueText(this._current);
    const labelled = this._hasLabel;
    return html`<span
      part="base"
      id="${this._id}-base"
      role="img"
      aria-label=${labelled ? text : `${this._name}: ${text}`}
      aria-labelledby=${labelled ? `${this._id}-label ${this._id}-base` : nothing}
    >
      ${items.map((n) => html`<span part="item">${this._renderGlyph(n, this._current)}</span>`)}
    </span>`;
  }

  private _renderRadios(items: number[]) {
    const shown = (!this.disabled && this._hover) || this._current;
    return html`<span
      part="base"
      role="radiogroup"
      aria-label=${this._hasLabel ? nothing : this._name}
      aria-labelledby=${this._hasLabel ? `${this._id}-label` : nothing}
      aria-describedby=${this._validation.ariaDescribedBy() || nothing}
      aria-required=${this.required ? "true" : nothing}
      aria-disabled=${this.disabled ? "true" : nothing}
      aria-invalid=${this._validation.showError ? "true" : "false"}
      @keydown=${this._onKeydown}
      @pointerleave=${() => (this._hover = 0)}
      ?data-preview=${this._hover > 0}
    >
      ${items.map(
        (n) =>
          html`<label part="item" @pointerenter=${(e: PointerEvent) => this._onPointerOver(e, n)}>
            <input
              type="radio"
              name=${this._id}
              value=${n}
              aria-label=${this._valueText(n)}
              .checked=${live(n === this._current)}
              ?disabled=${this.disabled}
              @click=${() => this._onClick(n)}
              @change=${(e: Event) => {
                e.stopPropagation();
                this._pick(n, { moment: true });
              }}
            />
            ${this._renderGlyph(n, shown, true)}
          </label>`,
      )}
    </span>`;
  }

  override render() {
    const items = Array.from({ length: this._count }, (_, i) => i + 1);
    return html`
      <div
        class="rating-label"
        part="label"
        id="${this._id}-label"
        aria-hidden=${this._hasLabel ? nothing : "true"}
      >
        <slot name="label" @slotchange=${() => this.requestUpdate()}>${this.label}</slot>
      </div>
      <div class="row">
        ${this.readonly ? this._renderImage(items) : this._renderRadios(items)}
        <slot></slot>
      </div>
      ${when(this._validation.showHint, () =>
        renderFieldHint({ hintId: this._validation.hintId, hintText: this.hint, hintTag: "div" }),
      )}
      ${when(this._validation.showError, () =>
        renderFieldErrors({ errorId: this._validation.errorId, errors: this.validationErrors }),
      )}
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "vu-rating": VuRating;
  }
}
