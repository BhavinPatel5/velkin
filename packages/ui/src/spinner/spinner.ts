import { html, LitElement, type PropertyValues } from "lit";
import { localized } from "@lit/localize";
import { customElement, property } from "lit/decorators.js";
import { keyed } from "lit/directives/keyed.js";
import { when } from "lit/directives/when.js";
import { devWarnInvalidPropValue } from "../internals/utils/dev-warn.js";
import { msg } from "../internals/utils/localize.js";
import { isSpinnerSize, SPINNER_SIZES } from "./internals/spinner-size.js";
import { spinnerStyles } from "./spinner.style.js";
import { drawMark, renderDrawnMark } from "../internals/styles/drawn-mark.css.js";
import type { VuSpinnerResult, VuSpinnerSize } from "./spinner.types.js";
import { withComponentPresets } from "../internals/controllers/preset-controller.js";

export type { VuSpinnerResult, VuSpinnerSize } from "./spinner.types.js";

/** activity indicator: eight spokes. */
const TICKS = [0, 1, 2, 3, 4, 5, 6, 7] as const;

const RESULTS: readonly VuSpinnerResult[] = ["", "success", "error"];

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
 * @csspart result - Tick or cross drawn once `result` is set.
 *
 * @cssproperty --spinner-speed - One full rotation period. Default: `var(--vu-duration-spin)`.
 * @cssproperty --spinner-size - Glyph block size; set it for a size outside the `sm`/`md`/`lg` presets. Default: `var(--vu-indicator-size-md)`.
 *
 * @property {VuSpinnerSize} size - Size preset (`sm`/`md`/`lg`) on the shared indicator scale. Default: `"md"`.
 * @property {VuSpinnerResult} result - Ends the loading as a drawn tick (`success`) or cross (`error`); empty keeps it spinning. Default: `""`.
 * @property {string} label - Accessible name; defaults to a localized loading label, or the result.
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
  /** Ends the loading as a drawn tick or cross; empty keeps it spinning. */
  @property({ type: String, reflect: true }) result: VuSpinnerResult = "";
  /** Accessible name; defaults to a localized loading label, or the result. */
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
    if (explicit) return explicit;
    if (this.result === "success") return msg("Done", { desc: "Agent plan status: done." });
    if (this.result === "error") return msg("Failed", { desc: "Step status: failed." });
    return String(msg("Loading", { desc: "Accessible name for a loading spinner." }));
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
    if (changed.has("result") && !RESULTS.includes(this.result)) {
      devWarnInvalidPropValue(this, "result", this.result, RESULTS, "");
      this.result = "";
    }
  }

  protected override firstUpdated(): void {
    this._announce(true);
  }

  override updated(changed: PropertyValues<this>): void {
    /* Later label changes update the live text in place. */
    const relabelled = changed.has("label") && changed.get("label") !== undefined;
    const ended = changed.has("result") && changed.get("result") !== undefined;
    if (relabelled || ended) this._announce(false);
    if (ended) drawMark(this.renderRoot);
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
        ${when(
          this.result,
          () =>
            html`<span part="result"
              >${keyed(
                this.result,
                renderDrawnMark(this.result === "error" ? "cross" : "check", true),
              )}</span
            >`,
        )}
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "vu-spinner": VuSpinner;
  }
}
