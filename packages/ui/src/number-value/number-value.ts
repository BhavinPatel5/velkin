import { html, LitElement } from "lit";
import { localized } from "@lit/localize";
import { customElement, property } from "lit/decorators.js";
import { withComponentPresets } from "../internals/controllers/preset-controller.js";
import { RollingText } from "../internals/controllers/rolling-text.js";
import { getLocale, msg } from "../internals/utils/localize.js";
import { formatNumberSafely } from "../internals/utils/number-format.js";
import { numberValueStyles } from "./number-value.style.js";
import type {
  VuNumberValueFormat,
  VuNumberValueNotation,
  VuNumberValueSignDisplay,
} from "./number-value.types.js";

export type {
  VuNumberValueFormat,
  VuNumberValueNotation,
  VuNumberValueSignDisplay,
} from "./number-value.types.js";

const FORMATS: readonly VuNumberValueFormat[] = ["decimal", "currency", "percent", "unit"];
const SIGNS: readonly VuNumberValueSignDisplay[] = [
  "auto",
  "always",
  "never",
  "exceptZero",
  "negative",
];

/** `value=""` means no value, not zero. */
const parseNumber = (text: string | null) => (text?.trim() ? Number(text) : undefined);

/**
 * @element vu-number-value
 *
 * @summary A number component that shows an amount, currency, percent, or unit by locale.
 *
 * @status stable
 * @since 0.1.0
 *
 * @documentation https://velkinui.com/docs/components/number-value
 *
 * @slot start - Icon or text before the number.
 * @slot end - Icon or text after the number.
 *
 * @property {number | undefined} value - The number. Unset, not a number or infinite shows `placeholder`.
 * @property {VuNumberValueFormat} format - Kind of number; `percent` shows 0.25 as 25%. Default: `"decimal"`.
 * @property {string} currency - ISO 4217 code for `format="currency"`, e.g. "EUR".
 * @property {string} unit - Unit for `format="unit"`, e.g. "kilometer-per-hour"; others are written as they are.
 * @property {VuNumberValueNotation} notation - `compact` shortens, e.g. 1.2K. Default: `"standard"`.
 * @property {number | undefined} minFractionDigits - Fewest decimals.
 * @property {number | undefined} maxFractionDigits - Most decimals.
 * @property {VuNumberValueSignDisplay} signDisplay - When the sign shows. Default: `"auto"`.
 * @property {string} locale - Language tag, e.g. "de-CH". Default: the language set on `vu-theme-provider`.
 * @property {string} placeholder - Shown when there is no number. Default: a dash, read as "No value".
 *
 * @csspart base - Wrapper.
 * @csspart value - The formatted number.
 *
 * @cssproperty --number-value-gap - Space between the number and the slots.
 */
@customElement("vu-number-value")
@localized()
@withComponentPresets
export class VuNumberValue extends LitElement {
  static override styles = numberValueStyles;

  private readonly _roll = new RollingText(this);

  /** The number. */
  @property({ converter: parseNumber }) value: number | undefined = undefined;
  /** Kind of number; `percent` shows 0.25 as 25%. */
  @property({ type: String }) format: VuNumberValueFormat = "decimal";
  /** ISO 4217 code for `format="currency"`. */
  @property({ type: String }) currency = "";
  /** Unit for `format="unit"`. */
  @property({ type: String }) unit = "";
  /** `compact` shortens, e.g. 1.2K. */
  @property({ type: String }) notation: VuNumberValueNotation = "standard";
  /** Fewest decimals. */
  @property({ type: Number }) minFractionDigits: number | undefined = undefined;
  /** Most decimals. */
  @property({ type: Number }) maxFractionDigits: number | undefined = undefined;
  /** When the sign shows. */
  @property({ type: String }) signDisplay: VuNumberValueSignDisplay = "auto";
  /** Language tag; empty uses the language set on `vu-theme-provider`. */
  @property({ type: String }) locale = "";
  /** Shown when there is no number. */
  @property({ type: String }) placeholder = "";

  private _format(value: number): string {
    const style = FORMATS.includes(this.format) ? this.format : "decimal";
    return formatNumberSafely(
      value,
      this.locale.trim() || getLocale(),
      {
        style,
        currency: style === "currency" ? this.currency.trim() : undefined,
        unit: style === "unit" ? this.unit.trim() : undefined,
        notation: this.notation === "compact" ? "compact" : "standard",
        minimumFractionDigits: this.minFractionDigits,
        maximumFractionDigits: this.maxFractionDigits,
        signDisplay: SIGNS.includes(this.signDisplay)
          ? (this.signDisplay as Intl.NumberFormatOptions["signDisplay"])
          : "auto",
      },
      getLocale(),
    );
  }

  private _renderPlaceholder() {
    const own = this.placeholder.trim();
    if (own) return html`<span part="value">${own}</span>`;
    return html`<span part="value"
      ><span aria-hidden="true">—</span
      ><span class="visually-hidden"
        >${msg("No value", { desc: "Read in place of a number that is missing." })}</span
      ></span
    >`;
  }

  private _renderNumber(value: number) {
    const text = this._format(value);
    const digits = this._roll.render(text, value);
    return html`<data part="value" value=${value} ?data-rolling=${this._roll.active}
      >${digits}${text}</data
    >`;
  }

  override render() {
    /* React and Vue may assign the attribute text to the property. */
    const raw: unknown = this.value;
    const value = typeof raw === "string" ? parseNumber(raw) : raw;
    return html`<span part="base"
      ><slot name="start"></slot>${
        typeof value === "number" && Number.isFinite(value)
          ? this._renderNumber(value)
          : this._renderPlaceholder()
      }<slot name="end"></slot
    ></span>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "vu-number-value": VuNumberValue;
  }
}
