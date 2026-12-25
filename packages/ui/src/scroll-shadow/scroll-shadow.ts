import { html, LitElement, nothing, type PropertyValues } from "lit";
import { localized } from "@lit/localize";
import { customElement, property, query, state } from "lit/decorators.js";
import { withComponentPresets } from "../internals/controllers/preset-controller.js";
import { canUseResizeObserver } from "../internals/utils/env.js";
import { msg } from "../internals/utils/localize.js";
import { scrollShadowStyles } from "./scroll-shadow.style.js";
import type { VuScrollShadowOrientation } from "./scroll-shadow.types.js";

export type { VuScrollShadowOrientation } from "./scroll-shadow.types.js";

const DEFAULT_SIZE = 40;

/**
 * @element vu-scroll-shadow
 *
 * @summary A scroll area component that fades the edges where more content is hidden.
 *
 * @status experimental
 * @since 0.1.0
 *
 * @documentation https://velkinui.com/docs/components/scroll-shadow
 *
 * @slot - The content that scrolls.
 *
 * @property {VuScrollShadowOrientation} orientation - Which edges fade. Default: `"vertical"`.
 * @property {number} size - Longest fade, in pixels. Default: `40`.
 * @property {boolean} hideScrollbar - Hides the scrollbar; the content still scrolls. Default: `false`.
 * @property {string} label - Name of the scroll area, read when it gets focus.
 *
 * @csspart scroller - The scrolling element.
 * @csspart content - Wrapper around the content.
 *
 * @cssproperty --scroll-shadow-pad - Space around the content, e.g. to keep focus rings of the items in view.
 */
@customElement("vu-scroll-shadow")
@localized()
@withComponentPresets
export class VuScrollShadow extends LitElement {
  static override styles = scrollShadowStyles;

  /** Which edges fade. */
  @property({ type: String, reflect: true }) orientation: VuScrollShadowOrientation = "vertical";
  /** Longest fade, in pixels. */
  @property({ type: Number }) size = DEFAULT_SIZE;
  /** Hides the scrollbar; the content still scrolls. */
  @property({ type: Boolean, reflect: true }) hideScrollbar = false;
  /** Name of the scroll area. */
  @property({ type: String }) label = "";

  /** There is something to scroll to, so the area takes keyboard focus. */
  @state() private _overflows = false;

  @query('[part="scroller"]') private _scroller!: HTMLElement | null;
  @query('[part="content"]') private _content!: HTMLElement | null;

  private _observer: ResizeObserver | null = null;

  override connectedCallback(): void {
    super.connectedCallback();
    if (this.hasUpdated) this._observe();
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this._observer?.disconnect();
    this._observer = null;
  }

  protected override firstUpdated(): void {
    this._observe();
  }

  protected override updated(changed: PropertyValues<this>): void {
    if (changed.has("orientation") || changed.has("size")) {
      /* Once the update is over, as this may ask for another one. */
      void this.updateComplete.then(this._sync);
    }
  }

  /** The area and its content both change what is hidden; the observer also reports once at the start. */
  private _observe(): void {
    if (this._observer || !this.isConnected || !canUseResizeObserver()) return;
    this._observer = new ResizeObserver(this._sync);
    this._observer.observe(this._scroller!);
    this._observer.observe(this._content!);
  }

  /** Writes the fade lengths straight to the element, so scrolling never renders. */
  private readonly _sync = (): void => {
    const el = this._scroller;
    if (!el) return;
    const vertical = this.orientation !== "horizontal";
    const horizontal = this.orientation !== "vertical";
    const maxY = vertical ? el.scrollHeight - el.clientHeight : 0;
    const maxX = horizontal ? el.scrollWidth - el.clientWidth : 0;
    /* Right-to-left areas count from 0 down to -maxX. */
    const rtl = maxX > 0 && getComputedStyle(el).direction === "rtl";
    const start = rtl ? -el.scrollLeft : el.scrollLeft;

    const wanted = Number.isFinite(this.size) ? Math.max(0, this.size) : DEFAULT_SIZE;
    const fade = (hidden: number, viewport: number): string =>
      `${Math.round(Math.max(0, Math.min(hidden, wanted, viewport / 2)))}px`;
    this._write("--_top", fade(Math.min(el.scrollTop, maxY), el.clientHeight));
    this._write("--_bottom", fade(maxY - el.scrollTop, el.clientHeight));
    this._write("--_start", fade(Math.min(start, maxX), el.clientWidth));
    this._write("--_end", fade(maxX - start, el.clientWidth));

    /* Rounded sizes can differ by a pixel without anything being hidden. */
    this._overflows = maxY > 1 || maxX > 1;
  };

  private _write(name: string, value: string): void {
    const style = this._scroller!.style;
    if (style.getPropertyValue(name) !== value) style.setProperty(name, value);
  }

  override render() {
    const label = this.label.trim();
    const name =
      label ||
      msg("Scrollable content", {
        desc: "Name of a scroll area that has no label of its own, read when it gets keyboard focus.",
      });
    return html`
      <div
        part="scroller"
        role=${this._overflows ? (label ? "region" : "group") : nothing}
        aria-label=${this._overflows ? name : nothing}
        tabindex=${this._overflows ? 0 : nothing}
        @scroll=${this._sync}
      >
        <div part="content"><slot></slot></div>
      </div>
      <span class="ring" aria-hidden="true"></span>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "vu-scroll-shadow": VuScrollShadow;
  }
}
