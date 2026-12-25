import { html, LitElement, type PropertyValues } from "lit";
import { localized } from "@lit/localize";
import { customElement, property } from "lit/decorators.js";
import { devWarnInvalidPropValue } from "../internals/utils/dev-warn.js";
import { msg } from "../internals/utils/localize.js";
import { isSpinnerSize, SPINNER_SIZES } from "./internals/spinner-size.js";
import { spinnerStyles } from "./spinner.style.js";
import type { VuSpinnerSize } from "./spinner.types.js";
import { withComponentPresets } from "../internals/controllers/preset-controller.js";

export type { VuSpinnerSize } from "./spinner.types.js";

/** activity indicator: eight spokes. */
const TICKS = [0, 1, 2, 3, 4, 5, 6, 7] as const;

/**
 * @element vu-spinner
 *
 * @summary The activity indicator (eight-spoke spinner) with optional overlay modes.
 *
 * @status stable
 * @since 0.1.0
 *
 * @documentation https://velkinui.com/docs/components/spinner
 *
 * @csspart spinner - Root flex container; becomes the overlay surface when `overlay` / `fullscreen`.
 * @csspart ticks - Spoke container (activity indicator).
 * @csspart tick - Individual spoke.
 *
 * @cssproperty --spinner-speed - One full rotation period. Default: `var(--vu-duration-spin)`.
 * @cssproperty --spinner-size - Glyph block size; set it for a size outside the `sm`/`md`/`lg` presets. Default: `var(--vu-indicator-size-md)`.
 *
 * @property {VuSpinnerSize} size - Size preset (`sm`/`md`/`lg`) on the shared indicator scale. Default: `"md"`.
 * @property {string} label - Accessible name; defaults to a localized loading label.
 * @property {boolean} overlay - Covers the parent element as an overlay.
 * @property {boolean} fullscreen - Covers the viewport as a fullscreen overlay.
 * @property {boolean} backdropBlur - Blurs content behind overlay modes.
 * @property {boolean} paused - Pauses animation without removing the element.
 */
@customElement("vu-spinner")
@localized()
@withComponentPresets
export class VuSpinner extends LitElement {
  static override styles = spinnerStyles;

  /** Size preset on the shared indicator scale; set `--spinner-size` for anything else. */
  @property({ type: String, reflect: true }) size: VuSpinnerSize = "md";
  /** Accessible name; defaults to a localized loading label. */
  @property({ type: String }) label = "";
  /** Covers the parent element as an overlay. */
  @property({ type: Boolean, reflect: true }) overlay = false;
  /** Covers the viewport as a fullscreen overlay. */
  @property({ type: Boolean, reflect: true }) fullscreen = false;
  /** Blurs content behind overlay modes. */
  @property({ type: Boolean, reflect: true }) backdropBlur = false;
  /** Pauses animation without removing the element. */
  @property({ type: Boolean, reflect: true }) paused = false;

  /** Pending first announcement (the live region must exist before its text changes). */
  private _announceTimer: ReturnType<typeof setTimeout> | undefined;

  private _ariaLabel(): string {
    const explicit = this.label.trim();
    return explicit || String(msg("Loading", { desc: "Accessible name for a loading spinner." }));
  }

  override connectedCallback(): void {
    super.connectedCallback();
    if (this.hasUpdated) this._announce(true);
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    if (this._announceTimer !== undefined) clearTimeout(this._announceTimer);
    this._announceTimer = undefined;
    const live = this._liveText;
    if (live) live.textContent = "";
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
    if (changed.has("size") && !isSpinnerSize(this.size)) {
      devWarnInvalidPropValue(this, "size", this.size, SPINNER_SIZES, "md");
      this.size = "md";
    }
  }

  protected override firstUpdated(): void {
    this._announce(true);
  }

  override updated(changed: PropertyValues<this>): void {
    /* Later label changes update the live text in place. */
    if (changed.has("label") && changed.get("label") !== undefined) this._announce(false);
  }

  private get _liveText(): HTMLElement | null {
    return this.renderRoot?.querySelector<HTMLElement>(".live-text") ?? null;
  }

  /**
   * Writes the loading text into the persistent live region. Live regions announce
   * content *changes*, so the first text lands one task after the region is rendered;
   * later label changes update it in place. The text node is not Lit-bound.
   */
  private _announce(deferred: boolean): void {
    const write = () => {
      this._announceTimer = undefined;
      const live = this._liveText;
      if (live && this.isConnected) live.textContent = this._ariaLabel();
    };
    if (this._announceTimer !== undefined) clearTimeout(this._announceTimer);
    if (deferred) this._announceTimer = setTimeout(write, 0);
    else write();
  }

  override render() {
    return html`
      <div part="spinner" role="status" aria-live="polite" aria-label=${this._ariaLabel()}>
        <span class="live-text"></span>
        <div part="ticks">
          ${TICKS.map((i) => html`<span part="tick" style=${`--tick-i:${i}`}></span>`)}
        </div>
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "vu-spinner": VuSpinner;
  }
}
