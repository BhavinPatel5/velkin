import { html, LitElement, nothing, type PropertyValues } from "lit";
import { localized } from "@lit/localize";
import { customElement, property, query } from "lit/decorators.js";
import { when } from "lit/directives/when.js";
import { withComponentPresets } from "../internals/controllers/preset-controller.js";
import { ICONS } from "../internals/icon.js";
import { msg } from "../internals/utils/localize.js";
import { reflectString } from "../internals/utils/reflect-string.js";
import { safeUrl } from "../internals/utils/safe-url.js";
import { VuIcon } from "../icon/icon.js";
import { linkStyles } from "./link.style.js";
import type { VuLinkColor, VuLinkSize, VuLinkUnderline } from "./link.types.js";

export type { VuLinkColor, VuLinkSize, VuLinkUnderline } from "./link.types.js";

/**
 * @element vu-link
 *
 * @summary A link component with underline styles, colours, and an external-link icon.
 *
 * @status experimental
 * @since 0.1.0
 *
 * @documentation https://velkinui.com/docs/components/link
 * @dependency vu-icon
 *
 * @slot - Link text.
 * @slot start - Icon before the text.
 * @slot end - Icon after the text.
 *
 * @property {string} href - Where the link goes. Unsafe addresses such as `javascript:` are dropped.
 * @property {string} target - Where it opens, e.g. `_blank`. Default: `""` (`_blank` when `external`).
 * @property {string} rel - Anchor `rel`. Default: `noopener noreferrer` when it opens a new tab.
 * @property {string | boolean | undefined} download - Downloads instead of opening; a string is the file name.
 * @property {boolean} external - Adds the external-link icon and opens a new tab unless `target` says otherwise. Default: `false`.
 * @property {VuLinkUnderline} underline - When the underline shows. Default: `"always"`.
 * @property {VuLinkColor} color - Text colour; `default` takes the surrounding colour. Default: `"primary"`.
 * @property {VuLinkSize} size - Sets the text size of a link on its own; empty takes the surrounding size and flows with the text. Default: `""`.
 * @property {boolean} disabled - Not a link target any more: no address, no focus. Default: `false`.
 *
 * @method focus - Focuses the link.
 * @method blur - Removes focus from the link.
 * @method click - Follows the link.
 *
 * @csspart base - The native `<a>`.
 * @csspart label - Wrapper around the text.
 * @csspart icon - External-link icon.
 *
 * @cssproperty --link-color - Text colour.
 * @cssproperty --link-gap - Space between the text and an icon.
 */
@customElement("vu-link")
@localized()
@withComponentPresets
export class VuLink extends LitElement {
  static override styles = linkStyles;

  static dependencies: Record<string, CustomElementConstructor> = {
    "vu-icon": VuIcon,
  };

  /** Where the link goes. */
  @property({ type: String }) href = "";
  /** Where it opens; empty means the same tab, or a new one when `external`. */
  @property({ type: String }) target = "";
  /** Anchor `rel`; safe default for a new tab. */
  @property({ type: String }) rel = "";
  /** Downloads instead of opening; a string is the file name. */
  @property({ type: String }) download: string | boolean | undefined = undefined;
  /** Adds the external-link icon and opens a new tab unless `target` says otherwise. */
  @property({ type: Boolean, reflect: true }) external = false;
  /** When the underline shows. */
  @property({ type: String, reflect: true }) underline: VuLinkUnderline = "always";
  /** Text colour; `default` takes the surrounding colour. */
  @property({ type: String, reflect: true }) color: VuLinkColor = "primary";
  /** Text size for a link on its own; empty takes the surrounding size. */
  @property(reflectString) size: VuLinkSize = "";
  /** Not a link target any more: no address, no focus. */
  @property({ type: Boolean, reflect: true }) disabled = false;

  @query("a") private _anchor!: HTMLAnchorElement | null;

  private _safeHref: string | undefined;

  protected override willUpdate(changed: PropertyValues<this>): void {
    if (changed.has("href")) this._safeHref = safeUrl(this.href, { source: "vu-link" });
  }

  /** Focuses the link. */
  override focus(options?: FocusOptions): void {
    this._anchor?.focus(options);
  }

  /** Removes focus from the link. */
  override blur(): void {
    this._anchor?.blur();
  }

  /** Follows the link. */
  override click(): void {
    this._anchor?.click();
  }

  /** A router listening on the host must not see clicks on a disabled link. */
  private _onClick(e: MouseEvent): void {
    if (!this.disabled) return;
    e.preventDefault();
    e.stopPropagation();
  }

  override render() {
    const href = this.disabled ? undefined : this._safeHref;
    const target = this.target.trim() || (this.external ? "_blank" : "");
    const newTab = target.toLowerCase() === "_blank";
    const rel = this.rel.trim() || (newTab ? "noopener noreferrer" : "");
    const download = this.download === true ? "" : this.download;
    /* No white space inside the link: it would be underlined. */
    return html`<a
      part="base"
      href=${href ?? nothing}
      target=${target || nothing}
      rel=${rel || nothing}
      download=${download === false || download == null ? nothing : download}
      role=${this.disabled ? "link" : nothing}
      aria-disabled=${this.disabled ? "true" : nothing}
      @click=${this._onClick}
      ><slot name="start"></slot><span part="label"><slot></slot></span
      ><slot name="end"></slot>${when(
        this.external,
        () =>
          html`<span class="glyph" aria-hidden="true"
            ><vu-icon part="icon" icon=${ICONS.openInNew}></vu-icon
          ></span>`,
      )}${when(
        newTab,
        () =>
          html`<span class="note"
            ><span class="visually-hidden"
              >&nbsp;(${msg("opens in a new tab", {
                desc: "Read after the text of a link that opens a new browser tab.",
              })})</span
            ></span
          >`,
      )}</a
    >`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "vu-link": VuLink;
  }
}
