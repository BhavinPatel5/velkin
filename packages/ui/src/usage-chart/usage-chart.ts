import { html, isServer, LitElement, nothing, svg, type PropertyValues } from "lit";
import { localized } from "@lit/localize";
import { customElement, property, state } from "lit/decorators.js";
import { hostLocale } from "../internals/utils/host-locale.js";
import { msg, str } from "../internals/utils/localize.js";
import type { VuUsagePoint, VuUsageUnit } from "./usage-chart.types.js";
import { usageChartStyles } from "./usage-chart.style.js";
import { TouchTooltipController } from "../internals/controllers/touch-tooltip.js";
import { ElementWidthController } from "../internals/controllers/element-width.js";
import { RollingText } from "../internals/controllers/rolling-text.js";
import { ChartEnterController } from "../internals/controllers/chart-enter.js";
import { withComponentPresets } from "../internals/controllers/preset-controller.js";

export type { VuUsagePoint, VuUsageUnit } from "./usage-chart.types.js";

/** Plot size before the first measurement (SSR); then one SVG unit is one CSS pixel. */
const DEFAULT_WIDTH = 600;
const PLOT_BLOCK = 160;
/** Room above the top gridline for its label. */
const PAD_T = 8;
const H = PLOT_BLOCK - PAD_T;
const PAD_L = 44;
const PAD_B = 22;

/** 1, 2, 2.5, 5 × 10ⁿ: a round axis maximum at or above `v`. */
function niceMax(v: number): number {
  if (v <= 0) return 1;
  const p = 10 ** Math.floor(Math.log10(v));
  for (const m of [1, 2, 2.5, 5, 10]) if (m * p >= v) return m * p;
  return 10 * p;
}

/**
 * @element vu-usage-chart
 * @summary A usage chart: one bar per period for tokens or spend, the total as a headline, details on hover or arrow keys.
 * @status stable
 * @since 0.1.0
 * @documentation https://velkinui.com/docs/components/usage-chart
 * @property {VuUsagePoint[]} data - One value per period (day, week…), oldest first.
 * @property {VuUsageUnit} unit - `tokens` or `currency`. Default: `"tokens"`.
 * @property {string} currency - ISO currency for `unit="currency"`. Default: `"USD"`.
 * @property {string} heading - Title. Default: localized "Usage".
 * @property {string} period - Shown under the total, e.g. "Last 14 days".
 * @csspart base - The card.
 * @csspart total - Headline total.
 * @csspart plot - The bars.
 * @csspart tooltip - Hover details.
 */
@customElement("vu-usage-chart")
@localized()
@withComponentPresets
export class VuUsageChart extends LitElement {
  static override styles = usageChartStyles;

  /** Values per period. */
  @property({ attribute: false }) data: VuUsagePoint[] = [];
  /** What the values measure. */
  @property({ type: String }) unit: VuUsageUnit = "tokens";
  /** Currency code. */
  @property({ type: String }) currency = "USD";
  /** Title. */
  @property({ type: String }) heading = "";
  /** Period label. */
  @property({ type: String }) period = "";

  @state() private _active = -1;
  @state() private _width = DEFAULT_WIDTH;
  @state() private _measured = false;

  private readonly _touch = new TouchTooltipController(this, () => (this._active = -1));

  private readonly _totalRoll = new RollingText(this);
  /** Bars grow in a wave from the oldest period. */
  private readonly _entrance = new ChartEnterController(this, {
    root: () => this.renderRoot.querySelector<HTMLElement>('[part="base"]'),
    ready: () => this._measured && this.data.length > 0,
    wave: () => ({ marks: ".bar", order: (box) => (this._isRtl() ? -box.x : box.x) }),
  });

  constructor() {
    super();
    // Labels and bar corners keep their shape at any width: the viewBox follows the plot.
    new ElementWidthController(this, () => this._measure());
  }

  private _measure(): void {
    const width = this.renderRoot?.querySelector(".plot-wrap")?.clientWidth ?? 0;
    if (width <= 0) return;
    this._width = width;
    this._measured = true;
  }

  protected override willUpdate(changed: PropertyValues): void {
    super.willUpdate(changed);
    if (this.hasUpdated && changed.has("data")) this._entrance.end();
  }

  private _isRtl(): boolean {
    return !isServer && getComputedStyle(this).direction === "rtl";
  }

  private _lang(): string {
    return hostLocale(this) || "en";
  }

  /** Formatters by language and options: making one for every row is slow. */
  private readonly _formats = new Map<string, Intl.NumberFormat>();

  private _fmt(v: number, compact: boolean): string {
    if (!Number.isFinite(v)) return "–";
    const opts: Intl.NumberFormatOptions =
      this.unit === "currency"
        ? {
            style: "currency",
            currency: this.currency,
            maximumFractionDigits: compact && (v >= 10 || Number.isInteger(v)) ? 0 : 2,
          }
        : compact
          ? { notation: "compact", maximumFractionDigits: 1 }
          : { maximumFractionDigits: 0 };
    try {
      const lang = this._lang();
      const key = lang + JSON.stringify(opts);
      let format = this._formats.get(key);
      if (!format) this._formats.set(key, (format = new Intl.NumberFormat(lang, opts)));
      return format.format(v);
    } catch {
      return String(v);
    }
  }

  private _spoken(v: number): string {
    if (Number.isFinite(v)) return this._fmt(v, false);
    return msg("no value", {
      id: "vu-chart-no-value-01819f",
      desc: "Chart point without a value.",
    });
  }

  private _onKey(e: KeyboardEvent) {
    const n = this.data.length;
    if (!n) return;
    const rtl = this._isRtl();
    let i = this._active < 0 ? n - 1 : this._active;
    if (e.key === "ArrowRight") i += rtl ? -1 : 1;
    else if (e.key === "ArrowLeft") i += rtl ? 1 : -1;
    else if (e.key === "Home") i = 0;
    else if (e.key === "End") i = n - 1;
    else return;
    e.preventDefault();
    this._active = Math.max(0, Math.min(n - 1, i));
  }

  override render() {
    const data = this.data;
    const n = data.length;
    /* A missing value is a gap: no bar, and no part of the total. */
    const values = data.map((d) => d.value).filter((v) => Number.isFinite(v));
    const total = values.reduce((sum, v) => sum + v, 0);
    const max = niceMax(values.reduce((top, v) => Math.max(top, v), 0));
    const W = this._width;
    /** RTL mirrors the plot: the axis sits on the right and the oldest period starts there. */
    const rtl = this._isRtl();
    const flip = (x: number, w = 0) => (rtl ? W - x - w : x);
    const plotW = W - PAD_L;
    const plotH = H - PAD_B;
    const slot = n ? plotW / n : plotW;
    const barW = Math.max(2, Math.min(28, slot - 2));
    const y = (v: number) => plotH - (v / max) * plotH;
    const ticks = [0, max / 2, max];
    const active = this._active >= 0 ? data[this._active] : undefined;
    const name = this.heading || msg("Usage", { desc: "Usage chart title." });
    const totalText = this._fmt(total, false);
    const digits = this._totalRoll.render(totalText, total);
    return html`
      <figure part="base">
        <figcaption>
          <span class="heading">${name}</span>
          <span part="total" ?data-rolling=${this._totalRoll.active}>${digits}${totalText}</span>
          ${this.period ? html`<span class="period">${this.period}</span>` : nothing}
        </figcaption>
        ${
          n
            ? html`<div class="plot-wrap">
                <svg
                  part="plot"
                  viewBox=${`0 ${-PAD_T} ${W} ${PLOT_BLOCK}`}
                  preserveAspectRatio="none"
                  tabindex="0"
                  role="img"
                  aria-label=${msg(str`${name}: ${totalText} in total. Use arrow keys to read each bar.`, { desc: "Usage chart summary." })}
                  @keydown=${this._onKey}
                  @pointerleave=${this._touch.onLeave}
                  @pointercancel=${this._touch.onCancel}
                  @blur=${() => (this._active = -1)}
                >
                  ${ticks.map(
                    (
                      t,
                    ) => svg`<line class="grid" x1=${flip(PAD_L)} x2=${flip(W)} y1=${y(t)} y2=${y(t)}></line>
                    <text class="tick" x=${flip(PAD_L - 6)} y=${y(t)} dy="0.32em" text-anchor=${rtl ? "start" : "end"}>${this._fmt(t, true)}</text>`,
                  )}
                  ${data.map((d, i) => {
                    const x = flip(PAD_L + i * slot + (slot - barW) / 2, barW);
                    const top = y(Number.isFinite(d.value) ? d.value : 0);
                    const h = plotH - top;
                    const r = Math.min(4, barW / 2, h);
                    const path =
                      h <= 0
                        ? ""
                        : `M${x} ${plotH}V${top + r}Q${x} ${top} ${x + r} ${top}H${x + barW - r}Q${x + barW} ${top} ${x + barW} ${top + r}V${plotH}Z`;
                    return svg`<g class=${i === this._active ? "col active" : "col"} @pointerenter=${() => (this._active = i)}>
                    <rect class="hit" x=${flip(PAD_L + i * slot, slot)} y="0" width=${slot} height=${plotH}></rect>
                    ${path ? svg`<path class="bar" d=${path}></path>` : nothing}
                  </g>`;
                  })}
                  ${[0, Math.floor((n - 1) / 2), n - 1]
                    .filter((v, k, a) => a.indexOf(v) === k)
                    .map(
                      (i) =>
                        svg`<text class="tick" x=${flip(PAD_L + i * slot + slot / 2)} y=${H - 4} text-anchor="middle">${data[i]!.label}</text>`,
                    )}
                </svg>
                ${
                  active
                    ? html`<div
                        part="tooltip"
                        style=${`left: ${(flip(PAD_L + this._active * slot + slot / 2) / W) * 100}%`}
                        aria-hidden="true"
                      >
                        <span class="tip-label">${active.label}</span>
                        <strong>${this._fmt(active.value, false)}</strong>
                      </div>`
                    : nothing
                }
              </div>`
            : html`<p class="empty">
                ${msg("No usage yet.", { desc: "Usage chart has no data." })}
              </p>`
        }
        <!-- Always on the page: a live region added together with its text is often not read. -->
        <div class="visually-hidden" aria-live="polite">
          ${active ? `${active.label}: ${this._spoken(active.value)}` : nothing}
        </div>
        <!-- Hidden on a wrapper: Firefox does not clip a table (or its caption) by its own box. -->
        <div class="visually-hidden">
          <table>
            <caption>
              ${name}
            </caption>
            <thead>
              <tr>
                <th scope="col">
                  ${msg("Period", { id: "vu-chart-period-usage", desc: "Usage chart data table: the period column (a day, week or month)." })}
                </th>
                <th scope="col">${msg("Usage", { desc: "Usage chart title." })}</th>
              </tr>
            </thead>
            <tbody>
              ${data.map(
                (d) =>
                  html`<tr>
                    <td>${d.label}</td>
                    <td>${this._fmt(d.value, false)}</td>
                  </tr>`,
              )}
            </tbody>
          </table>
        </div>
      </figure>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "vu-usage-chart": VuUsageChart;
  }
}
