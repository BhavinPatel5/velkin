import { html, LitElement, nothing } from "lit";
import { customElement, property } from "lit/decorators.js";
import { VuIcon } from "../icon/icon.js";
import type { VuStatusItemTone } from "./status-item.types.js";
import { statusItemStyles } from "./status-item.style.js";
import { withComponentPresets } from "../internals/controllers/preset-controller.js";

export type { VuStatusItemTone } from "./status-item.types.js";

/**
 * @element vu-status-item
 * @summary A compact status bar entry: an icon and short text, as a button or as plain text.
 * @status experimental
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
  static override styles = statusItemStyles;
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

  protected override updated(): void {
    // Counts and other short labels never shorten on a narrow bar: the longer ones give way first.
    this.toggleAttribute("data-short", this.label.length <= 5);
  }

  override render() {
    const inner = html`${
        this.icon ? html`<vu-icon icon=${this.icon} aria-hidden="true"></vu-icon>` : nothing
      }${this.label ? html`<span class="label">${this.label}</span>` : nothing}<slot></slot>`;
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
