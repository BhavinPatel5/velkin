import { html, LitElement, nothing, type PropertyValues } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import { VuIcon } from "../icon/icon.js";
import { ICONS } from "../internals/icon.js";
import { avatarStyles } from "./avatar.style.js";
import type { VuAvatarColor, VuAvatarRadius, VuAvatarSize } from "./avatar.types.js";
import { withComponentPresets } from "../internals/controllers/preset-controller.js";
import { devWarnInvalidPropValue } from "../internals/utils/dev-warn.js";
import { MOTION_DURATION_MS } from "../internals/utils/motion.js";

export type { VuAvatarColor, VuAvatarRadius, VuAvatarSize } from "./avatar.types.js";

/** Allowed `radius` values; anything else normalizes to `"full"`. */
const AVATAR_RADII: readonly VuAvatarRadius[] = ["full", "md"];

/** Hoisted default-fallback icon — never re-allocated per render. */
const DEFAULT_FALLBACK_ICON = html`<vu-icon icon=${ICONS.person} aria-hidden="true"></vu-icon>`;

/** Shared grapheme segmenter (lazily created; `null` where `Intl.Segmenter` is unavailable). */
let graphemeSegmenter: Intl.Segmenter | null | undefined;

/** First `count` user-perceived characters (graphemes), never splitting surrogate pairs or emoji sequences. */
function firstGraphemes(text: string, count: number): string {
  if (graphemeSegmenter === undefined) {
    graphemeSegmenter =
      typeof Intl !== "undefined" && typeof Intl.Segmenter === "function"
        ? new Intl.Segmenter(undefined, { granularity: "grapheme" })
        : null;
  }
  if (!graphemeSegmenter) return Array.from(text).slice(0, count).join("");
  let out = "";
  let taken = 0;
  for (const { segment } of graphemeSegmenter.segment(text)) {
    out += segment;
    if (++taken >= count) break;
  }
  return out;
}

/** Splits a name on whitespace, keeps at most two parts (first + last), uppercases (locale-aware, grapheme-safe). */
function deriveInitials(name: string): string {
  const trimmed = name.trim();
  if (!trimmed) return "";
  const parts = trimmed.split(/\s+/);
  /* Han / Kana / Hangul names: one character — two ideographs crowd a circle (Contacts shows one). */
  if (/^[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]/u.test(trimmed)) {
    return firstGraphemes(parts[0]!, 1);
  }
  if (parts.length === 1) {
    const word = parts[0]!;
    /* A single word is one letter, like Contacts ("Cher" → "C"); a word of 1–2 characters is
       already initials ("JD") and is shown whole. */
    const isInitials = firstGraphemes(word, 3) === firstGraphemes(word, 2);
    return firstGraphemes(word, isInitials ? 2 : 1).toLocaleUpperCase();
  }
  return (
    firstGraphemes(parts[0]!, 1) + firstGraphemes(parts[parts.length - 1]!, 1)
  ).toLocaleUpperCase();
}

/**
 * @element vu-avatar
 *
 * @summary An avatar component with image, initials, icon, or custom content.
 *
 * @status stable
 * @since 0.1.0
 *
 * @documentation https://velkinui.com/docs/components/avatar
 * @dependency vu-icon
 *
 * @slot - Custom fallback when the image is absent or fails.
 *
 * @property {string} src - Image URL.
 * @property {string} name - Derives initials and default `alt`.
 * @property {string} alt - Image accessible name; defaults to `name`. Also names the initials / icon fallback (`role="img"`) while no photo shows.
 * @property {VuAvatarSize} size - Overall dimension. Default: `"md"`.
 * @property {VuAvatarRadius} radius - Corner radius: `"full"` (circle) or `"md"` (rounded square). Default: `"full"`.
 * @property {VuAvatarColor} color - Fallback surface intent. Default: `"default"`.
 * @property {boolean} bordered - Colored ring around the avatar. Default: `false`.
 * @property {boolean} disabled - Dims the avatar (pointer events stay on so tooltips keep working). Default: `false`.
 *
 * @csspart avatar - Outer surface.
 * @csspart image - The `<img>` element.
 * @csspart fallback - Slot, initials, or default icon wrapper.
 *
 * @cssproperty --avatar-size - Outer dimension.
 * @cssproperty --avatar-bg - Fallback background.
 * @cssproperty --avatar-fg - Fallback foreground.
 * @cssproperty --avatar-radius - Corner radius.
 * @cssproperty --avatar-ring - Ring color when `bordered`.
 * @cssproperty --avatar-ring-offset - Gap between surface and ring.
 * @cssproperty --avatar-bordered-gap-color - Ring gap fill — must match the parent surface (defaults to page background). Ring paints outside the host box.
 * @cssproperty --avatar-font-size - Initials font size.
 * @cssproperty --avatar-icon-size - Default fallback icon size.
 */
@customElement("vu-avatar")
@withComponentPresets
export class VuAvatar extends LitElement {
  static override styles = avatarStyles;

  static dependencies: Record<string, CustomElementConstructor> = {
    "vu-icon": VuIcon,
  };

  /** Image URL. */
  @property({ type: String })
  src = "";

  /** Derives initials and default `alt`. */
  @property({ type: String })
  name = "";

  /** Image accessible name; defaults to `name`. */
  @property({ type: String })
  alt = "";

  /** Overall dimension. */
  @property({ type: String, reflect: true })
  size: VuAvatarSize = "md";

  /** Corner radius. */
  @property({ type: String, reflect: true })
  radius: VuAvatarRadius = "full";

  /** Fallback surface intent. */
  @property({ type: String, reflect: true })
  color: VuAvatarColor = "default";

  /** Colored ring around the avatar. */
  @property({ type: Boolean, reflect: true })
  bordered = false;

  /** Dims and disables pointer events. */
  @property({ type: Boolean, reflect: true })
  disabled = false;

  /** True after the `<img>` reports a load error; advances the fallback chain. */
  @state()
  private _imageError = false;

  /** True after the `<img>` successfully loads (or is already complete from cache). */
  @state()
  private _imageLoaded = false;

  /** When the photo was asked for, and whether it took long enough for the fallback to be seen. */
  private _askedAt = 0;
  private _imageFades = false;

  override willUpdate(changed: PropertyValues<this>): void {
    if (changed.has("radius") && !AVATAR_RADII.includes(this.radius)) {
      devWarnInvalidPropValue(this, "radius", this.radius, AVATAR_RADII, "full");
      this.radius = "full";
    }
    if (changed.has("src")) {
      this._imageError = false;
      this._imageLoaded = false;
      this._imageFades = false;
      this._askedAt = performance.now();
    }
    if (changed.has("disabled")) {
      if (this.disabled) {
        this.setAttribute("aria-disabled", "true");
      } else {
        this.removeAttribute("aria-disabled");
      }
    }
  }

  override updated(_changed: PropertyValues<this>): void {
    // Cached images may fire 'load' before the listener attaches — sync from complete.
    // Defer @state write so Lit does not warn change-in-update.
    if (this._showImage && !this._imageLoaded && !this._imageError) {
      const img = this.renderRoot.querySelector('[part="image"]') as HTMLImageElement | null;
      if (img?.complete && img.naturalHeight > 0) {
        queueMicrotask(() => {
          if (this._showImage && !this._imageLoaded && !this._imageError) {
            this._imageLoaded = true;
          }
        });
      }
    }
  }

  /** Effective accessible name for the `<img>` (falls back to `name`, then empty / decorative). */
  private get _resolvedAlt(): string {
    return this.alt || this.name || "";
  }

  /** True when the `<img>` should render — `src` is set and hasn't failed. */
  private get _showImage(): boolean {
    return this.src.length > 0 && !this._imageError;
  }

  /** True once the photo is ready to cover the fallback. */
  private get _imageReady(): boolean {
    return this._showImage && this._imageLoaded;
  }

  /** Derived initials (see `deriveInitials`); falls back to the empty string when `name` is empty. */
  private get _initials(): string {
    return deriveInitials(this.name);
  }

  private _onImageError = (): void => {
    this._imageError = true;
    this._imageLoaded = false;
  };

  private _onImageLoad = (): void => {
    if (!this._imageLoaded) {
      this._imageFades = performance.now() - this._askedAt > MOTION_DURATION_MS.fast;
    }
    this._imageError = false;
    this._imageLoaded = true;
  };

  override render() {
    const showImage = this._showImage;
    const imageReady = this._imageReady;
    const initials = this._initials;
    const accessibleName = this._resolvedAlt;
    /* While no photo is showing, the fallback carries the name (initials alone read as "J D"). */
    const fallbackName = !imageReady && accessibleName ? accessibleName : "";

    return html`
      <div part="avatar" ?data-fade=${imageReady && this._imageFades}>
        ${
          showImage
            ? html`<img
                part="image"
                src=${this.src}
                alt=${accessibleName}
                loading="lazy"
                decoding="async"
                ?data-loading=${!imageReady}
                aria-hidden=${imageReady ? nothing : "true"}
                @load=${this._onImageLoad}
                @error=${this._onImageError}
              />`
            : nothing
        }
        <div
          part="fallback"
          ?hidden=${imageReady}
          role=${fallbackName ? "img" : nothing}
          aria-label=${fallbackName || nothing}
          aria-hidden=${imageReady ? "true" : nothing}
        >
          <slot>${initials || DEFAULT_FALLBACK_ICON}</slot>
        </div>
      </div>
    `;
  }
}
declare global {
  interface HTMLElementTagNameMap {
    "vu-avatar": VuAvatar;
  }
}
