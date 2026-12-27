import { html, LitElement, nothing, type PropertyValues } from "lit";
import { customElement, property } from "lit/decorators.js";
import { VuIcon } from "../icon/icon.js";
import type { VuStatusItemTone } from "./status-item.types.js";
import { statusItemStyles } from "./status-item.style.js";
import { withComponentPresets } from "../internals/controllers/preset-controller.js";
import { captureLabelSwap, labelSwapStyles } from "../internals/controllers/label-swap.js";
import { captureSwap } from "../internals/utils/content-swap.js";

export type { VuStatusItemTone } from "./status-item.types.js";

/** A line number or a count: it follows typing, so it changes without a movement. */
const words = (text: string) => text.replace(/[\p{Nd}.,]+/gu, "0");

/**
 * @element vu-status-item
 * @summary A compact status bar entry: an icon and short text, as a button or as plain text.
 * @status stable
 * @since 0.1.0
 * @documentation https://velkinui.com/docs/components/status-item
 * @dependency vu-icon
 * @slot - Extra content after the label (a meter, a status pill).
 * @property {string} icon - Leading icon.
 * @property {string} label - Short text.
 * @property {string} description - Longer text for the tooltip and accessible name, e.g. "2 errors, 3 warnings".
 * @property {VuStatusItemTone} tone - Text tint. Default: `"default"`.
 * @property {boolean} static - Plain text rather than a button. Default: `false`.
 * @csspart base - The button or text.
 */
@customElement("vu-status-item")
@withComponentPresets
export class VuStatusItem extends LitElement {
  static override styles = [labelSwapStyles, statusItemStyles];
  static dependencies = { "vu-icon": VuIcon };

  /** Leading icon. */
  @property({ type: String }) icon = "";
  /** Short text. */
  @property({ type: String }) label = "";
  /** Tooltip and accessible name. */
  @property({ type: String }) description = "";
  /** Text tint. */
  @property({ type: String, reflect: true }) tone: VuStatusItemTone = "default";
  /** Plain text. */
  @property({ type: Boolean, reflect: true }) static = false;

  /** Change the icon and the label in place; set for the running update only. */
  private _swaps: ((() => void) | null)[] = [];

  protected override willUpdate(changed: PropertyValues<this>): void {
    this._swaps = [];
    if (!this.hasUpdated) return;
    const box = (name: string) => this.renderRoot.querySelector<HTMLElement>(name);
    const icon = changed.get("icon") && this.icon ? box(".icon") : null;
    if (icon) this._swaps.push(captureSwap(icon));
    const label = changed.get("label");
    if (label && this.label && words(label) !== words(this.label)) {
      this._swaps.push(captureLabelSwap(box(".label")));
    }
  }

  protected override updated(): void {
    for (const play of this._swaps) play?.();
    this._swaps = [];
    // Counts and other short labels never shorten on a narrow bar: the longer ones give way first.
    this.toggleAttribute("data-short", this.label.length <= 5);
  }

  override render() {
    const inner = html`${
        this.icon
          ? html`<span class="icon"><vu-icon icon=${this.icon} aria-hidden="true"></vu-icon></span>`
          : nothing
      }${this.label ? html`<span class="label label-swap"><span>${this.label}</span></span>` : nothing}<slot
      ></slot>`;
    if (this.static) {
      return html`<span part="base" title=${this.description || nothing}
        >${inner}${
          this.description
            ? html`<span class="visually-hidden">${this.description}</span>`
            : nothing
        }</span
      >`;
    }
    return html`<button
      type="button"
      part="base"
      title=${this.description || nothing}
      aria-label=${this.description || nothing}
    >
      ${inner}
    </button>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "vu-status-item": VuStatusItem;
  }
}
