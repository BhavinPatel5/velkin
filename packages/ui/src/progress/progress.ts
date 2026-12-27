import { html, LitElement, nothing, svg, type PropertyValues } from "lit";
import { localized } from "@lit/localize";
import { customElement, property } from "lit/decorators.js";
import { ifDefined } from "lit/directives/if-defined.js";
import { when } from "lit/directives/when.js";
import { styleMap } from "lit/directives/style-map.js";
import {
  devTag,
  devWarnInvalidPropValue,
  devWarnOnceForHost,
} from "../internals/utils/dev-warn.js";
import { msg } from "../internals/utils/localize.js";
import {
  clampProgressValue,
  normalizeProgressMax,
  progressPercent,
  progressWidths,
} from "./internals/progress-value.js";
import { progressStyles } from "./progress.style.js";
import type { VuProgressColor, VuProgressSize, VuProgressVariant } from "./progress.types.js";
import { withComponentPresets } from "../internals/controllers/preset-controller.js";
import { RollingText } from "../internals/controllers/rolling-text.js";
import { drawMark, renderDrawnMark } from "../internals/styles/drawn-mark.css.js";
import { isExpressiveMotion, MOTION_DURATION_MS } from "../internals/utils/motion.js";

export type {
  VuProgressColor,
  VuProgressSize,
  VuProgressVariant,
  VuProgressWidths,
} from "./progress.types.js";

const VARIANTS: readonly VuProgressVariant[] = ["default", "ring"];

/**
 * @element vu-progress
 *
 * @summary A progress component with linear, ring, and indeterminate modes.
 *
 * @status stable
 * @since 0.1.0
 *
 * @documentation https://velkinui.com/docs/components/progress
 *
 * @csspart container - Outer track shell or ring frame.
 * @csspart bar - Foreground fill in determinate mode.
 * @csspart buffer - Buffered segment behind the fill.
 * @csspart indeterminate - Animated segment in indeterminate mode.
 * @csspart ring - Ring SVG (`variant="ring"` only).
 * @csspart track - Ring track stroke (`variant="ring"` only).
 * @csspart value - The percentage (only with `showValue`).
 * @csspart mark - The tick drawn when progress reaches 100% in an expressive theme: inside a ring, or in place of the value.
 *
 * @cssproperty --progress-track-size - Track block size; overridden by `size`.
 * @cssproperty --progress-radius - Track and bar corner radius.
 * @cssproperty --progress-track-bg - Unfilled rail color.
 * @cssproperty --progress-buffer-bg - Buffer segment color.
 * @cssproperty --progress-fill-bg - Foreground fill color.
 * @cssproperty --progress-indeterminate-width - Indeterminate segment width.
 * @cssproperty --progress-indeterminate-speed - Indeterminate animation duration. Default: `var(--vu-duration-pulse)`.
 * @cssproperty --progress-ring-size - Ring diameter when `variant="ring"` (default: the shared indicator scale).
 * @cssproperty --progress-ring-stroke - Ring stroke width when `variant="ring"` (default `max(2px, size / 8)`).
 *
 * @property {VuProgressVariant} variant - Linear bar (`default`) or circular `ring`. Default: `"default"`.
 * @property {number} value - Determinate fill from 0 to max. Default: `0`.
 * @property {number} max - Maximum value for normalization. Default: `100`.
 * @property {number} buffer - Buffered amount behind the fill. Default: `0`.
 * @property {boolean} indeterminate - Animated unknown-progress mode. Default: `false`.
 * @property {VuProgressSize} size - Track thickness preset. Default: `"md"`.
 * @property {boolean} block - Stretches to the container width. Default: `false`.
 * @property {VuProgressColor} color - Foreground fill intent token. Default: `"primary"`.
 * @property {boolean} showValue - Shows the percentage after the bar or ring. Default: `false`.
 * @property {string} label - Accessible name; empty uses locale catalog. Default: `""`.
 */
@customElement("vu-progress")
@localized()
@withComponentPresets
export class VuProgress extends LitElement {
  static override styles = progressStyles;

  /** Linear bar (`default`) or circular `ring`. */
  @property({ type: String, reflect: true }) variant: VuProgressVariant = "default";
  /** Determinate fill from 0 to max. */
  @property({ type: Number }) value = 0;
  /** Maximum value for normalization. */
  @property({ type: Number }) max = 100;
  /** Buffered amount behind the fill. */
  @property({ type: Number }) buffer = 0;
  /** Animated unknown-progress mode. */
  @property({ type: Boolean, reflect: true }) indeterminate = false;
  /** Track thickness preset. */
  @property({ type: String, reflect: true }) size: VuProgressSize = "md";
  /** Stretches to the container width. */
  @property({ type: Boolean, reflect: true }) block = false;
  /** Foreground fill intent token. */
  @property({ type: String, reflect: true }) color: VuProgressColor = "primary";
  /** Shows the percentage after the bar or ring. */
  @property({ type: Boolean, reflect: true }) showValue = false;
  /** Accessible name; empty uses locale catalog. */
  @property({ type: String }) label = "";

  private readonly _roll = new RollingText(this);
  private _rolledAt = 0;
  private _shownText = "";
  private _complete = false;
  /** Progress reached 100% while it was on screen. */
  private _ticked = false;

  private get _isRing(): boolean {
    return this.variant === "ring";
  }

  private _ariaLabel(): string {
    const explicit = this.label.trim();
    return (
      explicit ||
      String(
        msg("Progress", {
          id: "nu.progress.aria-label",
          desc: "Accessible name for a progress bar.",
        }),
      )
    );
  }

  /* ARIA and the drawn bar share one normalisation: non-finite value → 0,
     non-finite / non-positive max → 100. */
  private _ariaValueNow(): number | typeof nothing {
    if (this.indeterminate) return nothing;
    return clampProgressValue(this.value, this.max);
  }

  private _ariaValueText(): string | typeof nothing {
    if (this.indeterminate) return nothing;
    return `${Math.round(progressPercent(this.value, this.max))}%`;
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this._syncHostVars();
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
    if (changed.has("variant") && !VARIANTS.includes(this.variant)) {
      devWarnInvalidPropValue(this, "variant", this.variant, VARIANTS, "default");
      this.variant = "default";
    }
    const complete = !this.indeterminate && progressPercent(this.value, this.max) >= 100;
    if (complete !== this._complete) {
      this._ticked = complete && this.hasUpdated && isExpressiveMotion(this);
      if (this._ticked) this._drawTick = true;
    }
    this._complete = complete;
  }

  private _drawTick = false;

  override updated(changed: PropertyValues<this>): void {
    if (
      this.indeterminate &&
      this.value > 0 &&
      (changed.has("indeterminate") || changed.has("value"))
    ) {
      devWarnOnceForHost(
        this,
        "indeterminate-value-semantics",
        `${devTag(this)} In indeterminate mode, \`value\` sets the sweep segment width (0–100%), not fill progress.`,
      );
    }

    if (changed.has("indeterminate") || changed.has("value")) {
      this._syncHostVars();
    }
    if (this._drawTick) {
      this._drawTick = false;
      drawMark(this.renderRoot);
    }
  }

  private _syncHostVars(): void {
    const raw = Number(this.value);
    if (this.indeterminate && Number.isFinite(raw) && raw > 0) {
      const segment = Math.min(100, raw);
      this.style.setProperty("--progress-indeterminate-width", `${segment}%`);
      this.style.setProperty("--progress-indeterminate-scale", String(segment / 100));
    } else {
      this.style.removeProperty("--progress-indeterminate-width");
      this.style.removeProperty("--progress-indeterminate-scale");
    }
  }

  private _renderLinear(widths: ReturnType<typeof progressWidths>) {
    return when(
      this.indeterminate,
      () => html` <div part="indeterminate" class="linear-sweep"></div> `,
      () => html`
        <div
          part="buffer"
          class="linear-fill"
          style=${styleMap({ "--progress-pct": `${widths.buffer}%` })}
        ></div>
        <div
          part="bar"
          class="linear-fill"
          style=${styleMap({ "--progress-pct": `${widths.progress}%` })}
        ></div>
      `,
    );
  }

  /** Arc length as a pathLength-100 number; `stroke-dashoffset` eases between values. */
  private _ringArc(part: "bar" | "buffer", percent: number) {
    return svg`<circle
      part=${part}
      class=${percent > 0 ? "ring-arc" : "ring-arc is-empty"}
      pathLength="100"
      style=${styleMap({ "--progress-ring-pct": `${percent}%`, "--progress-ring-value": String(percent) })}
    ></circle>`;
  }

  private _renderRing(widths: ReturnType<typeof progressWidths>) {
    if (this.indeterminate) {
      return html`<span part="indeterminate" class="ring-spinner" aria-hidden="true"></span>`;
    }
    return html`
      <svg part="ring" aria-hidden="true" focusable="false">
        <circle part="track"></circle>
        ${this.buffer > 0 ? this._ringArc("buffer", widths.buffer) : nothing}
        ${this._ringArc("bar", widths.progress)}
      </svg>
      ${when(this._ticked, () => this._renderTick())}
    `;
  }

  private _renderTick() {
    return html`<span part="mark" aria-hidden="true">${renderDrawnMark("check", true)}</span>`;
  }

  /** The digits roll for single steps; a stream of updates just shows the latest number. */
  private _renderValue() {
    const text = this.indeterminate ? "" : String(this._ariaValueText());
    let roll = true;
    if (text !== this._shownText) {
      const now = performance.now();
      roll = !this._ticked && now - this._rolledAt > MOTION_DURATION_MS.slow;
      this._rolledAt = now;
      this._shownText = text;
    }
    const digits = this._roll.render(text, undefined, roll);
    const tick = this._ticked && !this._isRing;
    return html`<span part="value" aria-hidden="true"
      >${
        tick
          ? this._renderTick()
          : html`<span ?data-rolling=${this._roll.active}>${digits}${text}</span>`
      }</span
    >`;
  }

  override render() {
    const widths = progressWidths(this.value, this.max, this.buffer);

    return html`
      <div
        part="container"
        role="progressbar"
        aria-label=${this._ariaLabel()}
        aria-valuemin="0"
        aria-valuemax=${normalizeProgressMax(this.max)}
        aria-valuenow=${this._ariaValueNow()}
        aria-valuetext=${ifDefined(this._ariaValueText())}
      >
        ${this._isRing ? this._renderRing(widths) : this._renderLinear(widths)}
      </div>
      ${when(this.showValue, () => this._renderValue())}
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "vu-progress": VuProgress;
  }
}
