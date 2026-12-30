import { html, LitElement, nothing, svg } from "lit";
import { localized } from "@lit/localize";
import { customElement, property } from "lit/decorators.js";
import { VuTooltip } from "../tooltip/tooltip.js";
import { msg, str } from "../internals/utils/localize.js";
import { hostLocale } from "../internals/utils/host-locale.js";
import { defaultTruePresenceConverter } from "../internals/utils/boolean-attribute.js";
import type { VuContextMeterPart, VuContextMeterSize } from "./context-meter.types.js";
import { contextMeterStyles } from "./context-meter.style.js";
import { ArriveOnce } from "../internals/controllers/arrive-once.js";
import { withComponentPresets } from "../internals/controllers/preset-controller.js";
import { RollingText } from "../internals/controllers/rolling-text.js";
import { playMeterRing, playMeterParts } from "./internals/context-meter-motion.js";

export type { VuContextMeterPart, VuContextMeterSize } from "./context-meter.types.js";

/** Share of the window at which the meter turns to the warning, then the danger, colour. */
const WARN_AT = 0.7;
const FULL_AT = 0.9;
/** A share that moved this much since the bars last grew lets them grow again. */
const BIG_CHANGE = 0.1;

/**
 * @element vu-context-meter
 * @summary A context meter component showing how much of a model's context window is used.
 * @status stable
 * @since 0.1.0
 * @documentation https://velkinui.com/docs/components/context-meter
 * @dependency vu-tooltip
 * @property {number} used - Tokens used. Default: `0`.
 * @property {number} limit - Context window size in tokens. Default: `0`.
 * @property {VuContextMeterPart[]} parts - Breakdown of the used tokens shown on hover / focus.
 * @property {number} compactAt - Share of the window (0–1) at which older messages are summarised; marks the ring and the details. Default: `0` (none).
 * @property {string} label - Accessible name. Default: localized "Context".
 * @property {boolean} showValue - Shows the percentage beside the ring. Default: `true`.
 * @property {VuContextMeterSize} size - Density. Default: `"md"`.
 * @csspart meter - The focusable meter (`role="meter"`).
 * @csspart ring - The ring.
 * @csspart value - Percentage text.
 * @csspart details - Tooltip content.
 */
@customElement("vu-context-meter")
@localized()
@withComponentPresets
export class VuContextMeter extends LitElement {
  static override styles = contextMeterStyles;
  static dependencies = { "vu-tooltip": VuTooltip };

  /** Tokens used. */
  @property({ type: Number }) used = 0;
  /** Context window size in tokens. */
  @property({ type: Number }) limit = 0;
  /** Breakdown of the used tokens. */
  @property({ attribute: false }) parts: VuContextMeterPart[] = [];
  /** Share at which older messages are summarised. */
  @property({ type: Number }) compactAt = 0;
  /** Accessible name. */
  @property({ type: String }) label = "";
  /** Shows the percentage beside the ring. */
  @property({ type: Boolean, converter: defaultTruePresenceConverter }) showValue = true;
  /** Density. */
  @property({ type: String, reflect: true }) size: VuContextMeterSize = "md";

  private readonly _roll = new RollingText(this);
  private readonly _arrival = new ArriveOnce(this, () => playMeterRing(this));
  /** Shares of the parts when their bars last grew. */
  private _grown: number[] | null = null;

  protected override updated(): void {
    if (this._arrival.done) return;
    /* The meter has no size before the tooltip around it is rendered. */
    void this.renderRoot
      .querySelector<VuTooltip>("vu-tooltip")!
      .updateComplete.then(() => this._arrival.ready());
  }

  /** The bars grow the first time they are seen, and again when they changed a lot since. */
  private _onDetails = (): void => {
    const shares = this._shares();
    const before = this._grown;
    const same =
      before?.length === shares.length &&
      shares.every((share, i) => Math.abs(share - before[i]!) < BIG_CHANGE);
    if (same) return;
    this._grown = shares;
    playMeterParts(this);
  };

  private _shares(): number[] {
    const values = this.parts.map((p) => Math.max(0, p.value) || 0);
    const total = values.reduce((n, value) => n + value, 0) || 1;
    return values.map((value) => value / total);
  }

  private _fmt(n: number): string {
    try {
      /* Format in the page's language, not the machine's. */
      return new Intl.NumberFormat(hostLocale(this) ?? "en", {
        notation: "compact",
        maximumFractionDigits: 1,
      }).format(n);
    } catch {
      return String(Math.round(n));
    }
  }

  /** Radial tick, as wide as the ring, where compaction starts (the ring is drawn from the top). */
  private _compactTick() {
    const at = Math.min(Math.max(this.compactAt, 0), 1);
    if (!at) return nothing;
    const a = at * 2 * Math.PI;
    const p = (r: number) => [10 + r * Math.cos(a), 10 + r * Math.sin(a)].map((v) => v.toFixed(2));
    const [x1, y1] = p(6.25);
    const [x2, y2] = p(8.75);
    return svg`<line class="compact" x1=${x1} y1=${y1} x2=${x2} y2=${y2}></line>`;
  }

  override render() {
    const limit = Math.max(0, this.limit);
    const used = Math.max(0, Math.min(this.used, limit || this.used));
    const ratio = limit ? used / limit : 0;
    const pct = Math.round(ratio * 100);
    const level = ratio >= FULL_AT ? "full" : ratio >= WARN_AT ? "warn" : "ok";
    const name = this.label || msg("Context", { desc: "Context meter name." });
    const usedText = this._fmt(used);
    const limitText = this._fmt(limit);
    const valueText = msg(str`${usedText} of ${limitText} tokens used`, {
      desc: "Context meter spoken value.",
    });
    const shares = this._shares();
    const percent = `${pct}%`;
    const digits = this.showValue ? this._roll.render(percent, pct) : nothing;
    return html`
      <vu-tooltip placement="top" @vu-open=${this._onDetails}>
        <span
          part="meter"
          class="meter ${level}"
          role="meter"
          tabindex="0"
          aria-label=${name}
          aria-valuemin="0"
          aria-valuemax=${limit}
          aria-valuenow=${used}
          aria-valuetext=${valueText}
        >
          <svg part="ring" viewBox="0 0 20 20" aria-hidden="true" focusable="false">
            ${svg`<circle class="track" cx="10" cy="10" r="7.5"></circle>
            <circle class="value" cx="10" cy="10" r="7.5" pathLength="100"
              style="stroke-dashoffset: ${100 - Math.min(pct, 100)}"></circle>`}
            ${this._compactTick()}
          </svg>
          ${
            this.showValue
              ? html`<span part="value" aria-hidden="true" ?data-rolling=${this._roll.active}
                  >${digits}${percent}</span
                >`
              : nothing
          }
        </span>
        <div slot="tooltip" part="details" class="details">
          <div class="title">
            <strong>${name}</strong>
            <span>${usedText} / ${limitText} · ${pct}%</span>
          </div>
          ${
            this.parts.length
              ? html`<ul class="parts">
                  ${this.parts.map(
                    (p, i) =>
                      html`<li>
                        <span class="part-label">${p.label}</span>
                        <span class="part-value">${this._fmt(p.value)}</span>
                        <span class="bar" aria-hidden="true"
                          ><span style=${`--share: ${shares[i]!.toFixed(4)}`}></span
                        ></span>
                      </li>`,
                  )}
                </ul>`
              : nothing
          }
          ${
            this.compactAt > 0
              ? html`<p class="hint">
                  ${msg(
                    str`Older messages are summarised at ${Math.round(this.compactAt * 100)}%.`,
                    {
                      desc: "Context meter: when compaction starts.",
                    },
                  )}
                </p>`
              : nothing
          }
          ${
            level !== "ok"
              ? html`<p class="hint">
                  ${
                    level === "full"
                      ? msg("Almost full: older messages will be summarised.", {
                          desc: "Context nearly full.",
                        })
                      : msg("Getting full.", { desc: "Context filling up." })
                  }
                </p>`
              : nothing
          }
        </div>
      </vu-tooltip>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "vu-context-meter": VuContextMeter;
  }
}
