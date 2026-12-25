import { html, LitElement, type PropertyValues } from "lit";
import { customElement, property } from "lit/decorators.js";
import { styleMap } from "lit/directives/style-map.js";
import {
  devTag,
  devWarnInvalidPropValue,
  devWarnOnceForHost,
} from "../internals/utils/dev-warn.js";
import { resolveSkeletonDimensions } from "./internals/skeleton-shape.js";
import { skeletonStyles } from "./skeleton.style.js";
import type { VuSkeletonAnimation, VuSkeletonVariant } from "./skeleton.types.js";
import { withComponentPresets } from "../internals/controllers/preset-controller.js";
import { safeCssValue } from "../internals/utils/css-value.js";

export type { VuSkeletonAnimation, VuSkeletonVariant } from "./skeleton.types.js";

const VARIANTS = ["text", "circular", "rectangular"] as const;
const VARIANT_SET = new Set<string>(VARIANTS);
const ANIMATIONS: readonly VuSkeletonAnimation[] = ["pulse", "none"];

/**
 * @element vu-skeleton
 *
 * @summary A skeleton component with calm pulsing placeholders for loading layouts.
 *
 * @status stable
 * @since 0.1.0
 *
 * @documentation https://velkinui.com/docs/components/skeleton
 *
 * @csspart root - The visible placeholder shape (size, radius, fill).
 *
 * @cssproperty --skel-bg - Placeholder surface color.
 * @cssproperty --skel-pulse-speed - Pulse animation period. Default: `var(--vu-duration-pulse)`.
 *
 * @property {VuSkeletonVariant} variant - Shape (`text`, `circular`, `rectangular`); sets the default size and corner radius.
 * @property {string} width - CSS width; blank uses the variant default.
 * @property {string} height - CSS height; blank uses the variant default.
 * @property {VuSkeletonAnimation} animation - Calm opacity `pulse` or static `none`. Default: `"pulse"`.
 * @property {boolean} inline - Inline-block text-line layout; with the default `rectangular` variant it uses the `text` line size (an explicit `height` still wins).
 */
@customElement("vu-skeleton")
@withComponentPresets
export class VuSkeleton extends LitElement {
  static override styles = skeletonStyles;

  /** Shape (`text`, `circular`, `rectangular`); sets the default size and corner radius. */
  @property({ type: String, reflect: true }) variant: VuSkeletonVariant = "rectangular";
  /** CSS width; blank uses the variant default. */
  @property({ type: String }) width = "";
  /** CSS height; blank uses the variant default. */
  @property({ type: String }) height = "";
  /** Calm opacity `pulse` (default) or static `none`. */
  @property({ type: String, reflect: true }) animation: VuSkeletonAnimation = "pulse";
  /** Inline-block text-line layout; on the default shape it takes the text-line size. */
  @property({ type: Boolean, reflect: true }) inline = false;

  protected override willUpdate(changed: PropertyValues<this>): void {
    if (changed.has("animation") && !ANIMATIONS.includes(this.animation)) {
      devWarnInvalidPropValue(this, "animation", this.animation, ANIMATIONS, "pulse");
      this.animation = "pulse";
    }
  }

  override updated(changed: PropertyValues<this>): void {
    if (changed.has("variant") && !VARIANT_SET.has(this.variant)) {
      devWarnOnceForHost(
        this,
        `invalid-variant:${this.variant}`,
        `${devTag(this)} received invalid \`variant="${this.variant}"\`. Allowed: ${VARIANTS.join(", ")}.`,
      );
    }
  }

  override render() {
    /* An inline skeleton stands in for words: on the default shape it takes the text-line size
       (it was a 40px block inside a 15px line). An explicit height still wins. */
    const variant = this.inline && this.variant === "rectangular" ? "text" : this.variant;
    const dims = resolveSkeletonDimensions(variant, this.width, this.height);

    return html`
      <div
        part="root"
        class=${this.animation}
        aria-hidden="true"
        style=${styleMap({
          inlineSize: safeCssValue(dims.width),
          blockSize: safeCssValue(dims.height),
          borderRadius: safeCssValue(dims.borderRadius),
        })}
      ></div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "vu-skeleton": VuSkeleton;
  }
}
