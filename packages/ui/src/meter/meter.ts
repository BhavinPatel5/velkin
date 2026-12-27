import { html, LitElement, nothing, type PropertyValues } from "lit";
import { localized } from "@lit/localize";
import { customElement, property } from "lit/decorators.js";
import { classMap } from "lit/directives/class-map.js";
import { styleMap } from "lit/directives/style-map.js";
import { when } from "lit/directives/when.js";
import { withComponentPresets } from "../internals/controllers/preset-controller.js";
import { RollingText } from "../internals/controllers/rolling-text.js";
import { ICONS } from "../internals/icon.js";
import { devWarnMissingAccessibleName } from "../internals/utils/dev-warn.js";
import { safeCssValue } from "../internals/utils/css-value.js";
import { hostLocale } from "../internals/utils/host-locale.js";
import { msg } from "../internals/utils/localize.js";
import { VuIcon } from "../icon/icon.js";
import { MeterEntrance } from "./internals/meter-entrance.js";
import { meterRange, meterStatus, roundShares } from "./internals/meter-value.js";
import { meterStyles } from "./meter.style.js";
import type {
  VuMeterColor,
  VuMeterSegment,
  VuMeterSize,
  VuMeterStatus,
  VuMeterValueFormat,
} from "./meter.types.js";

export type * from "./meter.types.js";

const INTENTS: Record<string, string> = {
  default: "var(--vu-color-default-text)",
  primary: "var(--vu-color-accent)",
  success: "var(--vu-color-success)",
  warning: "var(--vu-color-warning)",
  danger: "var(--vu-color-danger)",
};

const STATUS_COLOR: Record<VuMeterStatus, VuMeterColor> = {
  none: "primary",
  good: "success",
  warning: "warning",
  critical: "danger",
};

interface SegmentModel {
  label: string;
  value: number;
  color: string;
  text: string;
}

/**
 * @element vu-meter
 *
 * @summary A meter component for an amount in a known range, with thresholds, segments and a legend.
 *
 * @status stable
 * @since 0.1.0
 *
 * @documentation https://velkinui.com/docs/components/meter
 * @dependency vu-icon
 *
 * @property {number} value - The amount. Ignored when `segments` is set. Default: `0`.
 * @property {number} min - Lowest value; `0` when `segments` is set. Default: `0`.
 * @property {number} max - Highest value. Default: `100`.
 * @property {string} label - What is measured, e.g. "Disk space"; also the accessible name.
 * @property {string} valueText - Replaces the formatted value on screen and for screen readers, e.g. "64 of 100 GB".
 * @property {VuMeterValueFormat} valueFormat - Number format (`Intl.NumberFormat` options); `percent` shows the share of the range. Default: percent.
 * @property {number | undefined} low - Upper end of the low part of the range.
 * @property {number | undefined} high - Lower end of the high part of the range.
 * @property {number | undefined} optimum - The best value; it decides which part is good. Default: the middle of the range.
 * @property {VuMeterSegment[]} segments - Parts of a stacked meter (`{ label, value, color }`), in order.
 * @property {VuMeterColor} color - Fill colour; `auto` follows the thresholds. Default: `"auto"`.
 * @property {VuMeterSize} size - Track thickness and text size. Default: `"md"`.
 * @property {boolean} withoutHeader - Hide the label and value above the track; screen readers still get them. Default: `false`.
 * @property {boolean} withoutLegend - Hide the legend of a stacked meter; its parts are then read with the value. Default: `false`.
 *
 * @csspart base - The meter (`role="meter"`).
 * @csspart header - Label and value.
 * @csspart label - Label.
 * @csspart value - Value with its status icon.
 * @csspart track - The whole range.
 * @csspart fill - The filled part.
 * @csspart segment - One part of a stacked meter.
 * @csspart legend - Legend of a stacked meter.
 * @csspart legend-item - One legend entry.
 *
 * @cssproperty --meter-track-size - Track thickness; set by `size`.
 * @cssproperty --meter-track-bg - Colour of the unfilled track.
 * @cssproperty --meter-fill - Fill colour, over `color` and the thresholds.
 * @cssproperty --meter-radius - Corner radius of the track. Default: fully round.
 */
@customElement("vu-meter")
@localized()
@withComponentPresets
export class VuMeter extends LitElement {
  static override styles = meterStyles;
  static dependencies: Record<string, CustomElementConstructor> = { "vu-icon": VuIcon };

  /** The amount. */
  @property({ type: Number }) value = 0;
  /** Lowest value. */
  @property({ type: Number }) min = 0;
  /** Highest value. */
  @property({ type: Number }) max = 100;
  /** What is measured; also the accessible name. */
  @property({ type: String }) label = "";
  /** Replaces the formatted value on screen and for screen readers. */
  @property({ type: String }) valueText = "";
  /** Number format for the value and segments. */
  @property({ attribute: false }) valueFormat: VuMeterValueFormat = { style: "percent" };
  /** Upper end of the low part of the range. */
  @property({ type: Number }) low: number | undefined = undefined;
  /** Lower end of the high part of the range. */
  @property({ type: Number }) high: number | undefined = undefined;
  /** The best value; it decides which part of the range is good. */
  @property({ type: Number }) optimum: number | undefined = undefined;
  /** Parts of a stacked meter, in order. */
  @property({ attribute: false }) segments: VuMeterSegment[] = [];
  /** Fill colour; `auto` follows the thresholds. */
  @property({ type: String, reflect: true }) color: VuMeterColor = "auto";
  /** Track thickness and text size. */
  @property({ type: String, reflect: true }) size: VuMeterSize = "md";
  /** Hide the label and value above the track. */
  @property({ type: Boolean, reflect: true }) withoutHeader = false;
  /** Hide the legend of a stacked meter. */
  @property({ type: Boolean, reflect: true }) withoutLegend = false;

  private readonly _roll = new RollingText(this);
  private readonly _entrance = new MeterEntrance(this);

  private _numberFormat(): Intl.NumberFormat {
    try {
      return new Intl.NumberFormat(hostLocale(this), this.valueFormat ?? {});
    } catch {
      // A bad locale or option must not take the page down.
      return new Intl.NumberFormat(undefined, { style: "percent" });
    }
  }

  /** A share as a percentage that never rounds a little to 0% or almost full to 100%. */
  private _percent(share: number, nf: Intl.NumberFormat, rounded = share): string {
    const step = 10 ** -((nf.resolvedOptions().maximumFractionDigits ?? 0) + 2);
    if (share > 0 && rounded < step) return share < step ? `<${nf.format(step)}` : nf.format(step);
    if (share < 1 && rounded > 1 - step) return nf.format(1 - step);
    return nf.format(rounded);
  }

  private _segmentModels(nf: Intl.NumberFormat, range: number): SegmentModel[] {
    const percent = nf.resolvedOptions().style === "percent";
    const values = this.segments.map((s) => (Number.isFinite(s?.value) ? Math.max(0, s.value) : 0));
    const shares = values.map((v) => v / range);
    const rounded = percent
      ? roundShares(shares, nf.resolvedOptions().maximumFractionDigits ?? 0)
      : shares;
    let slot = 0;
    return this.segments.map((s, i) => {
      const own = safeCssValue(s?.color);
      const next = own ? "" : ++slot > 8 ? "var(--vu-color-muted)" : `var(--vu-chart-${slot})`;
      return {
        label: s?.label ?? "",
        value: values[i]!,
        color: (own && INTENTS[own]) || safeCssValue(own, next),
        text: percent ? this._percent(shares[i]!, nf, rounded[i]) : nf.format(values[i]!),
      };
    });
  }

  private _statusText(status: VuMeterStatus): string {
    if (status === "warning")
      return msg("Warning", {
        id: "vu-meter-warning",
        desc: "Meter status, read after the value: outside the good range.",
      });
    if (status === "critical")
      return msg("Critical", { desc: "Meter status, read after the value: in the worst range." });
    return "";
  }

  override updated(changed: PropertyValues<this>): void {
    super.updated(changed);
    devWarnMissingAccessibleName(this, !this.label.trim(), "Set `label` (what it measures).");
  }

  private _renderHeader(text: string, status: VuMeterStatus, value: number) {
    const alert = status === "warning" || status === "critical";
    /* An own text may change while the value stays. */
    const digits = this._roll.render(text, this.valueText.trim() ? undefined : value);
    return html`<div part="header">
      <span part="label">${this.label}</span>
      <span part="value"
        >${when(
          alert,
          () =>
            html`<vu-icon
              class=${classMap({ status: true, [status]: true })}
              icon=${status === "critical" ? ICONS.intentDanger : ICONS.intentWarning}
              aria-hidden="true"
            ></vu-icon>`,
        )}<span class="figure" ?data-rolling=${this._roll.active}>${digits}${text}</span></span
      >
    </div>`;
  }

  override render() {
    const stacked = !!this.segments?.length;
    const [lo, hi] = meterRange(stacked ? 0 : this.min, this.max);
    const range = hi - lo;
    const nf = this._numberFormat();
    const segments = stacked ? this._segmentModels(nf, range) : [];
    const total = segments.reduce((sum, s) => sum + s.value, 0);
    const value = stacked ? total : this.value;
    const has = Number.isFinite(value);
    const now = has ? Math.max(lo, Math.min(hi, value)) : lo;
    const share = has ? (value - lo) / range : 0;
    const text =
      this.valueText.trim() ||
      (!has
        ? "–"
        : nf.resolvedOptions().style === "percent"
          ? this._percent(share, nf)
          : nf.format(value));
    const status = meterStatus(now, [lo, hi], this.low, this.high, this.optimum);
    const shown = has ? status : "none";
    const legend = stacked && !this.withoutLegend;
    // The status word goes with any text, since the icon and colour are not read out.
    let spoken = [text, this._statusText(shown)].filter(Boolean).join(", ");
    if (stacked && !legend) {
      spoken += `: ${segments.map((s) => `${s.label} ${s.text}`.trim()).join(", ")}`;
    }
    const tone = Object.hasOwn(INTENTS, this.color ?? "") ? this.color : STATUS_COLOR[shown];
    const pct = ((now - lo) / range) * 100;
    const marks = [this.low, this.high].filter(
      (v): v is number => Number.isFinite(v) && v! > lo && v! < hi,
    );
    return html`
      <div
        part="base"
        class=${classMap({ [tone]: true })}
        role="meter"
        aria-label=${this.label.trim() || msg("Meter", { desc: "Default accessible name of a meter." })}
        aria-valuemin=${lo}
        aria-valuemax=${hi}
        aria-valuenow=${has ? now : nothing}
        aria-valuetext=${spoken}
      >
        ${when(!this.withoutHeader, () => this._renderHeader(text, shown, value))}
        <div part="track" class=${classMap({ stacked })}>
          ${
            stacked
              ? html`${segments.map((s) =>
                  s.value > 0
                    ? html`<span
                        part="segment"
                        style=${styleMap({
                          "flex-grow": String((s.value / Math.max(range, total)) * 100),
                          "--meter-key": s.color,
                        })}
                      ></span>`
                    : nothing,
                )}${
                  total < range
                    ? html`<span
                        class="rest"
                        style=${styleMap({ "flex-grow": String((1 - total / range) * 100) })}
                      ></span>`
                    : nothing
                }`
              : html`<div
                  part="fill"
                  class="linear-fill"
                  style=${styleMap({
                    "--progress-pct": pct > 0 ? `max(${pct}%, var(--meter-track-size))` : "0%",
                  })}
                ></div>`
          }
          ${marks.map(
            (v) =>
              html`<span
                class="threshold"
                style=${styleMap({ "inset-inline-start": `${((v - lo) / range) * 100}%` })}
              ></span>`,
          )}
        </div>
      </div>
      ${when(
        legend,
        () =>
          html`<ul part="legend">
            ${segments.map(
              (s) =>
                html`<li part="legend-item">
                  <span class="key" style=${styleMap({ "--meter-key": s.color })}></span>
                  <span>${s.label}</span>
                  <span class="figure">${s.text}</span>
                </li>`,
            )}
          </ul>`,
      )}
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "vu-meter": VuMeter;
  }
}
