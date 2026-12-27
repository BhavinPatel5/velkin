import { html, LitElement, type PropertyValues } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import { skeletonLoaderStyles } from "./skeleton-loader.style.js";
import { withComponentPresets } from "../internals/controllers/preset-controller.js";
import { readExitDurationMs } from "../internals/utils/motion.js";

export type { VuSkeletonLoaderSlot } from "./skeleton-loader.types.js";

/**
 * @element vu-skeleton-loader
 *
 * @summary A skeleton loader component that swaps placeholders for content.
 *
 * @status stable
 * @since 0.1.0
 *
 * @documentation https://velkinui.com/docs/components/skeleton-loader
 *
 * @slot placeholder - Composed `<vu-skeleton>` layout shown when `loading` is true.
 * @slot - Loaded content shown when `loading` is false.
 *
 * @csspart container - Root wrapper around both regions.
 * @csspart placeholder - Region that hosts the `placeholder` slot.
 * @csspart content - Region that hosts the default slot.
 *
 * @property {boolean} loading - Shows the `placeholder` slot and sets `aria-busy` when true.
 */
@customElement("vu-skeleton-loader")
@withComponentPresets
export class VuSkeletonLoader extends LitElement {
  static override styles = skeletonLoaderStyles;

  /** Shows the `placeholder` slot and sets `aria-busy` when true. */
  @property({ type: Boolean, reflect: true }) loading = false;

  /** True once `loading` has changed after first render: enables the swap fade. */
  @state() private _swapped = false;

  override connectedCallback(): void {
    super.connectedCallback();
    this._syncAriaBusy();
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
    if (changed.has("loading") && this.hasUpdated) this._swapped = true;
  }

  override updated(changed: PropertyValues<this>): void {
    if (changed.has("loading")) {
      this._syncAriaBusy();
      if (this._swapped) this._fadeOutgoing();
    }
  }

  private _fadeTimer: ReturnType<typeof setTimeout> | undefined;

  /** Keeps the outgoing region laid over the incoming one while it fades; it takes no room. */
  private _fadeOutgoing(): void {
    clearTimeout(this._fadeTimer);
    /* Before the duration is read: that computes styles, and the region would be gone by then. */
    this.renderRoot.querySelector('[part="container"]')?.setAttribute("data-fading", "");
    const ms = readExitDurationMs(this);
    if (ms > 0) this._fadeTimer = setTimeout(this._endFade, ms);
    else this._endFade();
  }

  private readonly _endFade = (): void => {
    clearTimeout(this._fadeTimer);
    this.renderRoot.querySelector('[part="container"]')?.removeAttribute("data-fading");
  };

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    if (this.hasUpdated) this._endFade();
  }

  private _syncAriaBusy(): void {
    this.setAttribute("aria-busy", String(this.loading));
  }

  override render() {
    return html`
      <div part="container" class=${this._swapped ? "swapped" : ""}>
        <div part="placeholder" ?hidden=${!this.loading}>
          <slot name="placeholder"></slot>
        </div>
        <div part="content" ?hidden=${this.loading}>
          <slot></slot>
        </div>
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "vu-skeleton-loader": VuSkeletonLoader;
  }
}
