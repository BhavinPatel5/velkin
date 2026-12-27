import { LitElement, html, nothing, type PropertyValues } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import { ifDefined } from "lit/directives/if-defined.js";
import { ImageAutoSizes } from "./internals/image-auto-sizes.js";
import { imageStyles } from "./image.style.js";
import { devTag, devWarnOnceForHost } from "../internals/utils/dev-warn.js";
import type {
  VuImageDecoding,
  VuImageFit,
  VuImageLoadDetail,
  VuImageLoading,
} from "./image.types.js";
import { withComponentPresets } from "../internals/controllers/preset-controller.js";
import { ICONS } from "../internals/icon.js";
import { VuIcon } from "../icon/icon.js";

/** Muted image glyph for the empty and error surfaces. */
const IMAGE_GLYPH = html`<vu-icon
  class="glyph"
  icon=${ICONS.previewImage}
  aria-hidden="true"
></vu-icon>`;

export type {
  VuImageDecoding,
  VuImageFit,
  VuImageLoadDetail,
  VuImageLoading,
} from "./image.types.js";

/**
 * @element vu-image
 *
 * @summary An image component with responsive srcset and optional auto sizes.
 *
 * @status stable
 * @since 0.1.0
 *
 * @documentation https://velkinui.com/docs/components/image
 *
 * @property {string} src - Primary image source URL.
 * @property {string | undefined} alt - Alternative text; `""` marks decorative. Unset with a `src` logs a dev warning (treated as decorative).
 * @property {string} srcset - Responsive source set string.
 * @property {string} sizes - Responsive sizes string.
 * @property {boolean} autoSizes - Computes `sizes` from host width (`autosizes` attr). Default: `false`.
 * @property {VuImageFit} fit - Object-fit preset. Default: `"cover"`.
 * @property {VuImageLoading} loading - Native loading hint. Default: `"lazy"`.
 * @property {VuImageDecoding} decoding - Native decoding hint. Default: `"async"`.
 * @method reload - Retries the current `src` after a failed load.
 *
 * @slot fallback - Shown instead of the browser's broken-image glyph when `src` fails to load.
 *
 * @fires {CustomEvent<VuImageLoadDetail>} vu-load - The image loaded.
 * @fires {CustomEvent<VuImageLoadDetail>} vu-error - The image failed to load (404, expired URL, …).
 *
 * @csspart img - The underlying `<img>` element.
 * @csspart placeholder - Empty-state block when `src` is blank.
 * @csspart fallback - Wrapper around the `fallback` slot after a load error (default: a muted image glyph).
 *
 * @cssproperty --image-placeholder-bg - Surface shown while loading, empty or failed (default `--vu-color-surface-secondary`).
 * @cssproperty --image-placeholder-fg - Glyph colour on that surface.
 *
 * The host gets a `loaded` attribute once the image has loaded; an image that was not there yet
 * sharpens from a soft blur.
 */
@customElement("vu-image")
@withComponentPresets
export class VuImage extends LitElement {
  static override styles = imageStyles;

  static dependencies: Record<string, CustomElementConstructor> = {
    "vu-icon": VuIcon,
  };

  /** Primary image source URL. */
  @property({ type: String })
  src = "";

  /** Alternative text; `""` marks decorative; unset (with a `src`) warns in dev. */
  @property({ type: String })
  alt: string | undefined = undefined;

  /** Responsive source set string. */
  @property({ type: String })
  srcset = "";

  /** Responsive sizes string. */
  @property({ type: String })
  sizes = "";

  /** Computes `sizes` from host width. */
  @property({ type: Boolean })
  autoSizes = false;

  /** Object-fit preset. */
  @property({ type: String, reflect: true })
  fit: VuImageFit = "cover";

  /** Native loading hint. */
  @property({ type: String })
  loading: VuImageLoading = "lazy";

  /** Native decoding hint. */
  @property({ type: String })
  decoding: VuImageDecoding = "async";

  @state()
  private _computedSizes = "";

  /** The current `src` failed to load. */
  @state()
  private _error = false;

  private _autoSizes: ImageAutoSizes | null = null;

  /** Retries the current `src` after a failed load (e.g. from an app's own retry control). */
  reload(): void {
    if (!this._error) return;
    this._error = false;
    this._setLoaded(false);
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this._syncAutoSizes();
  }

  override disconnectedCallback(): void {
    this._autoSizes?.stop();
    this._autoSizes = null;
    super.disconnectedCallback();
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
    /* A new source gets a fresh attempt; render reads _error on this same tick. */
    if (changed.has("src")) {
      this._error = false;
      this._setLoaded(false);
    }
    /* Drop the measured value here, not in updated(): a reactive write there would schedule a
       second update from inside the first (Lit change-in-update). */
    if (changed.has("autoSizes") && !this.autoSizes) this._computedSizes = "";
  }

  /** Mirrors the loaded state on the host (`loaded`), which ends the placeholder surface. */
  private _setLoaded(loaded: boolean): void {
    this.toggleAttribute("loaded", loaded);
  }

  /**
   * Hides the image only while it is really on its way: a cached one shows at once, and one that
   * finished before this code ran (server render) sends no load event any more.
   */
  private _markPending(): void {
    const img = this.renderRoot.querySelector("img");
    if (!img) return;
    if (img.complete && img.naturalWidth) this._setLoaded(true);
    img.classList.toggle("pending", !img.complete);
  }

  override updated(changed: PropertyValues<this>): void {
    if (changed.has("src") || (changed as PropertyValues).get("_error")) this._markPending();
    if (changed.has("autoSizes")) {
      this._syncAutoSizes();
    }
    if ((changed.has("src") || changed.has("alt")) && this.src.trim() && this.alt === undefined) {
      devWarnOnceForHost(
        this,
        "missing-alt",
        `${devTag(this)} has a src but no alt; it is treated as decorative. Set alt (or alt="" for decorative images).`,
      );
    }
  }

  private _emit(type: "vu-load" | "vu-error"): void {
    this.dispatchEvent(
      new CustomEvent<VuImageLoadDetail>(type, {
        detail: { src: this.src },
        bubbles: true,
        composed: true,
      }),
    );
  }

  private _onLoad = (event: Event): void => {
    (event.currentTarget as HTMLImageElement).classList.remove("pending");
    this._error = false;
    this._setLoaded(true);
    this._emit("vu-load");
  };

  private _onError = (): void => {
    this._error = true;
    this._setLoaded(false);
    this._emit("vu-error");
  };

  private _syncAutoSizes(): void {
    if (!this.autoSizes) {
      this._autoSizes?.stop();
      this._autoSizes = null;
      return;
    }

    this._autoSizes ??= new ImageAutoSizes(this, (sizes) => {
      this._computedSizes = sizes;
    });
    this._autoSizes.start();
  }

  private _resolvedSizes(): string | undefined {
    const value = this.autoSizes ? this._computedSizes : this.sizes.trim();
    return value || undefined;
  }

  override render() {
    const hasSrc = this.src.trim() !== "";
    const sizesAttr = this._resolvedSizes();
    const alt = (this.alt ?? "").trim();

    if (!hasSrc) {
      return html`
        <div
          part="placeholder"
          role=${alt ? "img" : nothing}
          aria-label=${alt ? alt : nothing}
          aria-hidden=${alt ? nothing : "true"}
        >
          ${IMAGE_GLYPH}
        </div>
      `;
    }

    if (this._error) {
      return html`
        <div
          part="fallback"
          role=${alt ? "img" : nothing}
          aria-label=${alt ? alt : nothing}
          aria-hidden=${alt ? nothing : "true"}
        >
          <slot name="fallback">${IMAGE_GLYPH}</slot>
        </div>
      `;
    }

    return html`
      <img
        part="img"
        src=${this.src}
        alt=${alt}
        srcset=${ifDefined(this.srcset.trim() || undefined)}
        sizes=${ifDefined(sizesAttr)}
        loading=${this.loading}
        decoding=${this.decoding}
        @load=${this._onLoad}
        @error=${this._onError}
      />
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "vu-image": VuImage;
  }
}
