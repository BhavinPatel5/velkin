import { html, LitElement, nothing, type PropertyValues } from "lit";
import { localized } from "@lit/localize";
import { customElement, property } from "lit/decorators.js";
import { classMap } from "lit/directives/class-map.js";
import { when } from "lit/directives/when.js";
import { withComponentPresets } from "../internals/controllers/preset-controller.js";
import { RollingText } from "../internals/controllers/rolling-text.js";
import { SlotPresenceController } from "../internals/controllers/slot-presence.js";
import { ICONS } from "../internals/icon.js";
import { msg } from "../internals/utils/localize.js";
import { playMoment } from "../internals/utils/moment.js";
import { isExpressiveMotion, readMotionEasing } from "../internals/utils/motion.js";
import { VuIcon } from "../icon/icon.js";
import { VuProgress } from "../progress/progress.js";
import { statStyles } from "./stat.style.js";
import type { VuStatSize, VuStatTrend, VuStatVariant } from "./stat.types.js";

export type { VuStatSize, VuStatTrend, VuStatVariant } from "./stat.types.js";

const TREND_ICONS: Partial<Record<VuStatTrend, string>> = {
  up: ICONS.arrowUp,
  down: ICONS.arrowDown,
  flat: ICONS.decrement,
};

/**
 * @element vu-stat
 *
 * @summary A stat component with a label, value, trend, progress, and chart slot.
 *
 * @status stable
 * @since 0.1.0
 *
 * @documentation https://velkinui.com/docs/components/stat
 * @dependency vu-icon
 * @dependency vu-progress
 *
 * @slot - Extra content at the bottom.
 * @slot icon - Replaces `icon`, e.g. with an avatar or logo.
 * @slot value - Rich value; takes precedence over string `value`.
 * @slot actions - Buttons at the end of the label row.
 * @slot chart - A small chart such as `vu-sparkline`.
 *
 * @property {string} label - What is measured, e.g. "Revenue".
 * @property {string} value - The figure, already formatted, e.g. "$48,200".
 * @property {string} change - How much it changed, already formatted, e.g. "+12%".
 * @property {VuStatTrend} trend - `up`, `down` or `flat`: arrow, colour and spoken word for `change`. Default: `""`.
 * @property {boolean} inverted - A rise is bad and a fall is good, e.g. for costs or errors. Default: `false`.
 * @property {string} description - Context after the change, e.g. "vs last month".
 * @property {string} icon - Icon name (`prefix:name`) before the label.
 * @property {number | undefined} progress - Progress towards a goal, 0–100; unset hides the bar.
 * @property {VuStatVariant} variant - Surface, as on `vu-card`. Default: `"elevated"`.
 * @property {VuStatSize} size - Padding and type scale. Default: `"md"`.
 *
 * @csspart base - The surface.
 * @csspart header - Icon, label and actions.
 * @csspart icon - Icon.
 * @csspart label - Label.
 * @csspart actions - Actions.
 * @csspart value - Value.
 * @csspart change - Change with its arrow.
 * @csspart description - Description.
 * @csspart progress - Progress bar.
 * @csspart chart - Chart region.
 *
 * @cssproperty --stat-pad - Inner padding.
 * @cssproperty --stat-value-size - Font size of the value.
 */
@customElement("vu-stat")
@localized()
@withComponentPresets
export class VuStat extends LitElement {
  private static _idCounter = 0;

  /* Marks filled slots on the host so empty regions hide in every engine. */
  private readonly slotPresence = new SlotPresenceController(this);
  private readonly _roll = new RollingText(this);
  static override styles = statStyles;

  static dependencies: Record<string, CustomElementConstructor> = {
    "vu-icon": VuIcon,
    "vu-progress": VuProgress,
  };

  /** What is measured. */
  @property({ type: String }) label = "";
  /** The figure, already formatted. */
  @property({ type: String }) value = "";
  /** How much it changed, already formatted. */
  @property({ type: String }) change = "";
  /** Direction of the change. */
  @property({ type: String, reflect: true }) trend: VuStatTrend = "";
  /** A rise is bad and a fall is good. */
  @property({ type: Boolean, reflect: true }) inverted = false;
  /** Context after the change. */
  @property({ type: String }) description = "";
  /** Icon name before the label. */
  @property({ type: String }) icon = "";
  /** Progress towards a goal, 0–100; unset hides the bar. */
  @property({ type: Number }) progress: number | undefined = undefined;
  /** Surface, as on `vu-card`. */
  @property({ type: String, reflect: true }) variant: VuStatVariant = "elevated";
  /** Padding and type scale. */
  @property({ type: String, reflect: true }) size: VuStatSize = "md";

  private readonly _labelId = `vu-stat-${VuStat._idCounter++}`;

  /** A new figure sends its arrow in along the trend. */
  protected override updated(changed: PropertyValues<this>): void {
    const news = (["value", "change", "trend"] as const).some(
      (name) => changed.has(name) && changed.get(name) !== undefined,
    );
    const from = { up: "100%", down: "-100%" }[this.trend as string];
    if (!news || !from || !isExpressiveMotion(this)) return;
    const arrow = this.renderRoot.querySelector<HTMLElement>(".arrow > vu-icon");
    if (!arrow) return;
    playMoment(arrow, [
      { transform: `translateY(${from})`, easing: readMotionEasing(arrow, "pop") },
      { transform: "none" },
    ]);
  }

  private _trendText(): string {
    switch (this.trend) {
      case "up":
        return msg("Increased", { desc: "Direction of a statistic, read before the change." });
      case "down":
        return msg("Decreased", { desc: "Direction of a statistic, read before the change." });
      case "flat":
        return msg("Unchanged", { desc: "Direction of a statistic, read before the change." });
      default:
        return "";
    }
  }

  private _renderChange() {
    const arrow = TREND_ICONS[this.trend];
    const moved = this.trend === "up" || this.trend === "down";
    const good = moved && (this.trend === "up") !== this.inverted;
    return html`<span part="change" class=${classMap({ good, bad: moved && !good })}>
      ${when(
        arrow,
        () =>
          html`<span class="arrow" aria-hidden="true"><vu-icon icon=${arrow!}></vu-icon></span
            ><span class="visually-hidden">${this._trendText()}</span>`,
      )}
      ${when(this.change, () => html`<span class="figure">${this.change}</span>`)}
    </span>`;
  }

  override render() {
    const label = this.label.trim();
    const icon = this.icon.trim();
    const hasChange = !!this.change || !!TREND_ICONS[this.trend];
    const description = this.description.trim();
    const digits = this._roll.render(this.value);
    const showProgress = this.progress != null && Number.isFinite(this.progress);
    return html`
      <div part="base" role="group" aria-labelledby=${label ? this._labelId : nothing}>
        <div part="header">
          <span part="icon" class=${classMap({ "has-icon": !!icon })}
            ><slot name="icon"
              >${when(icon, () => html`<vu-icon icon=${icon} aria-hidden="true"></vu-icon>`)}</slot
            ></span
          >
          <span part="label" id=${this._labelId}>${this.label}</span>
          <span part="actions"><slot name="actions"></slot></span>
        </div>
        <div part="value">
          <slot name="value"
            ><span class="figure" ?data-rolling=${this._roll.active}
              >${digits}${this.value}</span
            ></slot
          >
        </div>
        ${when(
          hasChange || description,
          () =>
            html`<div class="trend">
              ${when(hasChange, () => this._renderChange())}
              ${when(description, () => html`<span part="description">${this.description}</span>`)}
            </div>`,
        )}
        ${when(
          showProgress,
          () =>
            html`<vu-progress
              part="progress"
              block
              size="sm"
              .value=${this.progress!}
              .label=${label}
            ></vu-progress>`,
        )}
        <div part="chart"><slot name="chart"></slot></div>
        <slot></slot>
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "vu-stat": VuStat;
  }
}
