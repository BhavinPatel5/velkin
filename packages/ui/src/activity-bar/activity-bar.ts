import { html, LitElement, nothing, type PropertyValues } from "lit";
import { localized } from "@lit/localize";
import { customElement, property } from "lit/decorators.js";
import { VuIcon } from "../icon/icon.js";
import { msg, str } from "../internals/utils/localize.js";
import { MovingMark } from "../internals/utils/moving-mark.js";
import { defaultTruePresenceConverter } from "../internals/utils/boolean-attribute.js";
import type { VuActivityChangeDetail, VuActivityItem } from "./activity-bar.types.js";
import { activityBarStyles } from "./activity-bar.style.js";
import { withComponentPresets } from "../internals/controllers/preset-controller.js";

export type { VuActivityChangeDetail, VuActivityItem } from "./activity-bar.types.js";

/**
 * @element vu-activity-bar
 * @summary A vertical icon rail that switches an app's side panel between views (files, search, agents).
 * @status stable
 * @since 0.1.0
 * @documentation https://velkinui.com/docs/components/activity-bar
 * @dependency vu-icon
 * @property {VuActivityItem[]} items - Views at the top.
 * @property {VuActivityItem[]} endItems - Views pinned to the bottom (settings, account).
 * @property {string} value - Shown view; `""` when the panel is closed. Default: `""`.
 * @property {boolean} collapsible - Pressing the shown view again closes the panel. Default: `true`.
 * @property {string} label - Accessible name. Default: localized "Views".
 * @fires {CustomEvent<VuActivityChangeDetail>} vu-change - The shown view changed.
 * @csspart base - The rail.
 * @csspart item - One view button.
 * @csspart badge - Count badge.
 */
@customElement("vu-activity-bar")
@localized()
@withComponentPresets
export class VuActivityBar extends LitElement {
  static override styles = activityBarStyles;
  static dependencies = { "vu-icon": VuIcon };

  /** Views at the top. */
  @property({ attribute: false }) items: VuActivityItem[] = [];
  /** Views at the bottom. */
  @property({ attribute: false }) endItems: VuActivityItem[] = [];
  /** Shown view. */
  @property({ type: String }) value = "";
  /** Pressing the shown view closes the panel. */
  @property({ type: Boolean, converter: defaultTruePresenceConverter }) collapsible = true;
  /** Accessible name. */
  @property({ type: String }) label = "";

  private readonly _mark = new MovingMark(this, {
    track: '[part="base"]',
    marked: ".pressed",
    className: "mark",
  });

  private get _all(): VuActivityItem[] {
    return [...this.items, ...this.endItems];
  }

  protected override updated(changed: PropertyValues<this>): void {
    if (changed.has("value") || changed.has("items") || changed.has("endItems")) {
      this._mark.settle();
    }
  }

  private _press(item: VuActivityItem, event: MouseEvent) {
    const value = item.value === this.value && this.collapsible ? "" : item.value;
    if (value === this.value) return;
    this._mark.capture(event);
    this.value = value;
    this.dispatchEvent(
      new CustomEvent<VuActivityChangeDetail>("vu-change", {
        detail: { value },
        bubbles: true,
        composed: true,
      }),
    );
  }

  private _onKey(e: KeyboardEvent) {
    const keys = ["ArrowDown", "ArrowUp", "Home", "End"];
    if (!keys.includes(e.key)) return;
    e.preventDefault();
    const buttons = [...this.renderRoot.querySelectorAll<HTMLButtonElement>('[part="item"]')];
    const i = buttons.indexOf(e.composedPath()[0] as HTMLButtonElement);
    const last = buttons.length - 1;
    const next =
      e.key === "Home"
        ? 0
        : e.key === "End"
          ? last
          : e.key === "ArrowDown"
            ? (i + 1) % buttons.length
            : (i - 1 + buttons.length) % buttons.length;
    buttons.forEach((b, k) => (b.tabIndex = k === next ? 0 : -1));
    buttons[next]?.focus();
  }

  private _item(item: VuActivityItem, focusable: boolean) {
    const pressed = item.value === this.value;
    const badge = item.badge;
    const name =
      badge !== undefined && badge !== ""
        ? msg(str`${item.label}, ${badge}`, { desc: "Activity view name with its count." })
        : item.label;
    return html`<button
      type="button"
      part="item"
      class=${pressed ? "pressed" : ""}
      aria-pressed=${pressed ? "true" : "false"}
      aria-label=${name}
      title=${item.label}
      tabindex=${focusable ? 0 : -1}
      @click=${(e: MouseEvent) => this._press(item, e)}
    >
      <vu-icon icon=${item.icon} aria-hidden="true"></vu-icon>
      ${
        badge !== undefined && badge !== ""
          ? html`<span part="badge" aria-hidden="true">${badge}</span>`
          : nothing
      }
    </button>`;
  }

  override render() {
    const all = this._all;
    const focusIndex = Math.max(
      0,
      all.findIndex((i) => i.value === this.value),
    );
    return html`<div
      part="base"
      role="toolbar"
      aria-orientation="vertical"
      aria-label=${this.label || msg("Views", { desc: "Activity bar name." })}
      @keydown=${this._onKey}
    >
      <div class="group">${this.items.map((it, i) => this._item(it, i === focusIndex))}</div>
      <div class="group">
        ${this.endItems.map((it, i) => this._item(it, i + this.items.length === focusIndex))}
      </div>
    </div>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "vu-activity-bar": VuActivityBar;
  }
}
