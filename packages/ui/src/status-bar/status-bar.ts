import { html, LitElement } from "lit";
import { localized } from "@lit/localize";
import { customElement, property } from "lit/decorators.js";
import { msg } from "../internals/utils/localize.js";
import type { VuStatusBarTone } from "./status-bar.types.js";
import { statusBarStyles } from "./status-bar.style.js";
import { withComponentPresets } from "../internals/controllers/preset-controller.js";

export type { VuStatusBarTone } from "./status-bar.types.js";

/**
 * @element vu-status-bar
 * @summary A status bar along the bottom of an app window, holding compact status items at its start and end.
 * @status experimental
 * @since 0.1.0
 * @documentation https://velkinui.com/docs/components/status-bar
 * @slot - Items at the start (branch, problems, sync).
 * @slot end - Items at the end (cursor position, language, agent status).
 * @property {string} label - Accessible name. Default: localized "Status bar".
 * @property {VuStatusBarTone} tone - Tints the whole bar. Default: `"default"`.
 * @csspart base - The bar.
 */
@customElement("vu-status-bar")
@localized()
@withComponentPresets
export class VuStatusBar extends LitElement {
  static override styles = statusBarStyles;

  /** Accessible name. */
  @property({ type: String }) label = "";
  /** Bar tint. */
  @property({ type: String, reflect: true }) tone: VuStatusBarTone = "default";

  override render() {
    return html`<div
      part="base"
      role="group"
      aria-label=${this.label || msg("Status bar", { desc: "Status bar name." })}
    >
      <div class="side"><slot></slot></div>
      <div class="side end"><slot name="end"></slot></div>
    </div>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "vu-status-bar": VuStatusBar;
  }
}
