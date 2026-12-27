import { LitElement, html, nothing } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import { styleMap } from "lit/directives/style-map.js";
import { isClient } from "../internals/utils/env.js";
import ionLocalSetData from "./ion-local.json";
import { iconStyles } from "./icon.style.js";
import {
  getIconRemoteBaseUrl,
  getIconRemoteFetch,
  peekLocalIconSvg,
  registerLocalIcon,
  registerLocalSet,
  resolveIconSvg,
  sanitizeIconSvg,
  setIconRemoteBaseUrl,
  setIconRemoteFetch,
} from "./internals/icon-data.js";
import { captureSwap } from "../internals/utils/content-swap.js";
import type { IconifyIcon, IconifySetData, VuIconFlip, VuIconRotateValue } from "./icon.types.js";
import { withComponentPresets } from "../internals/controllers/preset-controller.js";

export type { IconifyIcon, IconifySetData, VuIconFlip, VuIconRotateValue } from "./icon.types.js";

/**
 * @element vu-icon
 *
 * @summary An icon component with offline sets, lazy loading, and SVG fallback.
 *
 * @status stable
 * @since 0.1.0
 *
 * @documentation https://velkinui.com/docs/components/icon
 *
 * @slot - Fallback `<svg>` when remote/local icon data is unavailable.
 *
 * @property {string} icon - Icon name in `prefix:icon-name` format.
 * @property {boolean} inline - Inline alignment tweak for text contexts. Default: `false`.
 * @property {VuIconFlip} flip - Flip transform descriptor.
 * @property {VuIconRotateValue} rotate - Rotation descriptor (quarter turns or `deg`).
 * @property {boolean} lazy - Defers loading until visible. Default: `false`.
 * @property {boolean} animated - Shrinks the old icon out and grows the new one in when `icon` changes. Default: `false`.
 * @property {string} label - Accessible name; when set the icon is exposed as `role="img"`. Default: `""` (decorative).
 *
 * @method registerLocalSet - Registers a local Iconify set for offline/custom usage.
 * @method registerLocalIcon - Registers a single local icon override.
 *
 * Global config: `VuIcon.remoteFetch = false` disables runtime fetches from the
 * Iconify API (strict CSP / air-gapped apps); `VuIcon.remoteBaseUrl` points them at
 * a self-hosted mirror. Every icon the library itself renders (the `ICONS` registry
 * and built-in chrome) ships in a bundled offline subset, so library chrome never
 * needs the network. Icon markup is parsed as SVG and sanitized before painting.
 *
 * Directional glyphs mirror in RTL by themselves, as directional symbol sets do:
 * names with a `back` or `forward` part (`chevron-forward`, `arrow-back`, `return-down-back`)
 * plus `arrow-undo` / `arrow-redo`. Physical names (`chevron-right`, `arrow-left`) and media
 * transport (`play-back`, `play-skip-forward`) never mirror. Set CSS `scale` on the icon to override.
 *
 * Sizing and colour come from CSS: the glyph box is `1em` square (set `font-size` on the icon
 * or its parent) and paints with `currentColor` (set CSS `color`).
 *
 * @csspart icon - Icon container wrapping the SVG or slot.
 */
@customElement("vu-icon")
@withComponentPresets
export class VuIcon extends LitElement {
  static override styles = iconStyles;

  /** Registers a local Iconify set for offline/custom usage. */
  static registerLocalSet(prefix: string, data: IconifySetData): void {
    registerLocalSet(prefix, data);
  }

  /** Registers a single local icon override at a full `prefix:name` key. */
  static registerLocalIcon(fullName: string, icon: IconifyIcon): void {
    registerLocalIcon(fullName, icon);
  }

  /**
   * Whether icon names missing from local sets are fetched from the Iconify API at
   * runtime. Default `true`. Set `false` for strict CSP / offline deployments.
   */
  static get remoteFetch(): boolean {
    return getIconRemoteFetch();
  }

  static set remoteFetch(enabled: boolean) {
    setIconRemoteFetch(enabled);
  }

  /** Base URL used for remote icon fetches. Default `https://api.iconify.design`. */
  static get remoteBaseUrl(): string {
    return getIconRemoteBaseUrl();
  }

  static set remoteBaseUrl(url: string) {
    setIconRemoteBaseUrl(url);
  }

  /** Icon name in `prefix:icon-name` format. */
  @property({ type: String })
  icon = "";

  /** Inline alignment tweak for text contexts. */
  @property({ type: Boolean })
  inline = false;

  /** Flip transform descriptor. */
  @property({ type: String })
  flip: VuIconFlip = "";

  /** Rotation — quarter turns (number), `deg` string, or numeric string. */
  @property({ type: String })
  rotate: VuIconRotateValue = "0";

  /** Defers icon fetch until the host is visible. */
  @property({ type: Boolean })
  lazy = false;

  /** Shrinks the old icon out and grows the new one in when `icon` changes. */
  @property({ type: Boolean })
  animated = false;

  /** Accessible name; when set the icon is exposed as `role="img"`, otherwise it is decorative. */
  @property({ type: String })
  label = "";

  @state()
  private _svgContent: string | null = null;

  /** Icon name `_svgContent` was resolved for — stale results are never painted. */
  private _svgContentFor = "";

  /** Markup currently painted into `.iconify` (pre-sanitization source). */
  private _paintedSvg = "";

  @state()
  private _hasSlottedSvg = false;

  private _observer: IntersectionObserver | null = null;
  private _visible = false;

  override connectedCallback(): void {
    super.connectedCallback();
    if (this.lazy) {
      this._startObserver();
      return;
    }
    this._visible = true;
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this._stopObserver();
  }

  protected override firstUpdated(): void {
    this._paintSvg();
  }

  override updated(changed: Map<string, unknown>): void {
    if (changed.has("icon")) {
      this.toggleAttribute("data-rtl-mirror", isDirectionalIconName(this.icon));
    }
    if (changed.has("lazy")) {
      if (this.lazy) {
        this._startObserver();
      } else {
        this._stopObserver();
        this._visible = true;
        if (this.icon && !this._hasSlottedSvg) void this._loadIcon();
      }
    }

    if (changed.has("icon")) {
      if (this._hasSlottedSvg) {
        this._setSvgContent(null);
      } else if (!this.lazy || this._visible) {
        void this._loadIcon();
      } else {
        this._setSvgContent(null);
      }
    }
    this._paintSvg();
  }

  private _onSlotChange(e: Event): void {
    const slot = e.target as HTMLSlotElement;
    const nodes = slot.assignedNodes({ flatten: true });
    const hasSvg = nodes.some(
      (n) => n.nodeType === Node.ELEMENT_NODE && (n as Element).tagName.toUpperCase() === "SVG",
    );
    if (this._hasSlottedSvg === hasSvg) return;

    this._hasSlottedSvg = hasSvg;
    if (hasSvg && this.icon) {
      this._setSvgContent(null);
      return;
    }
    if (!hasSvg && this.icon && (this._visible || !this.lazy)) {
      void this._loadIcon();
    }
  }

  private _startObserver(): void {
    if (!isClient()) return;
    if (this._observer || !("IntersectionObserver" in window)) return;

    this._observer = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      this._visible = true;
      if (!this._hasSlottedSvg && this.icon) void this._loadIcon();
      this._stopObserver();
    });
    this._observer.observe(this);
  }

  private _stopObserver(): void {
    this._observer?.disconnect();
    this._observer = null;
  }

  private _paintSvg(): void {
    if (!isClient()) return;
    const span = this.renderRoot.querySelector(".iconify");
    if (!(span instanceof HTMLElement)) return;
    const name = this.icon.trim();
    const resolved = this._svgContentFor === name ? this._svgContent : null;
    const svg = this._hasSlottedSvg ? null : (resolved ?? peekLocalIconSvg(name));
    const next = svg ?? "";
    if (this._paintedSvg === next) return;
    /* The name can paint empty first while a remote icon loads: only icon-to-icon animates. */
    const play = this.animated && this._paintedSvg && next ? captureSwap(span) : null;
    this._paintedSvg = next;
    const clean = next ? sanitizedIconFor(next) : null;
    if (clean) span.replaceChildren(span.ownerDocument.importNode(clean, true));
    else span.replaceChildren();
    play?.();
  }

  private _setSvgContent(svg: string | null, forName = this.icon.trim()): void {
    if (this._svgContent === svg && this._svgContentFor === forName) return;
    queueMicrotask(() => {
      this._svgContentFor = forName;
      this._svgContent = svg;
      this.requestUpdate();
    });
  }

  private async _loadIcon(): Promise<void> {
    const name = this.icon.trim();
    if (!name) {
      this._setSvgContent(null);
      return;
    }

    try {
      const svg = await resolveIconSvg(name);
      /* Drop out-of-order results: `icon` may have changed while awaiting. */
      if (this.icon.trim() !== name) return;
      this._setSvgContent(svg, name);
    } catch {
      if (this.icon.trim() !== name) return;
      this._setSvgContent(null, name);
    }
  }

  private _rotationDeg(): number {
    const v = this.rotate;
    if (typeof v === "number") return v * 90;
    if (typeof v === "string") {
      if (v.endsWith("deg")) return parseFloat(v);
      const n = parseInt(v, 10);
      return Number.isFinite(n) ? n * 90 : 0;
    }
    return 0;
  }

  private _flipHas(val: "horizontal" | "vertical"): boolean {
    return this.flip
      .split(",")
      .map((part) => part.trim().toLowerCase())
      .includes(val);
  }

  private _transform(): string {
    const deg = this._rotationDeg();
    const h = this._flipHas("horizontal");
    const v = this._flipHas("vertical");
    const parts: string[] = [];
    if (deg) parts.push(`rotate(${deg}deg)`);
    if (h || v) parts.push(`scale(${h ? -1 : 1}, ${v ? -1 : 1})`);
    return parts.join(" ");
  }

  private _baseStyle(): Record<string, string> {
    const style: Record<string, string> = {};
    if (this.inline) style.verticalAlign = "-0.125em";
    return style;
  }

  override render() {
    const style = this._baseStyle();
    const transform = this._transform();
    if (transform) style.transform = transform;

    const name = this.icon.trim();
    const showIconify = !this._hasSlottedSvg && !!name;
    const label = this.label.trim();

    return html`
      <div
        part="icon"
        style=${styleMap(style)}
        role=${label ? "img" : nothing}
        aria-label=${label || nothing}
      >
        <span class="iconify" aria-hidden="true" ?hidden=${!showIconify}></span>
        <slot @slotchange=${this._onSlotChange} ?hidden=${showIconify}></slot>
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "vu-icon": VuIcon;
  }
}

/**
 * Auto-mirroring: `back` / `forward` glyphs and undo / redo point along the reading
 * direction; physical left / right names and media transport controls do not.
 */
export function isDirectionalIconName(name: string): boolean {
  const base = name.trim().toLowerCase().split(":").pop() ?? "";
  if (/(^|-)play(-|$)/.test(base)) return false;
  return /(^|-)(back|forward)(-|$)/.test(base) || /(^|-)arrow-(undo|redo)(-|$)/.test(base);
}

const defaultSet = ionLocalSetData as IconifySetData;

/**
 * Parsed + sanitized SVG per markup string, shared across instances (callers clone via
 * `importNode`, so cached trees are never inserted). Bounded: oldest entry evicted first.
 */
const SANITIZED_SVG_CACHE = new Map<string, SVGElement | null>();
const SANITIZED_SVG_CACHE_MAX = 512;

function sanitizedIconFor(markup: string): SVGElement | null {
  if (SANITIZED_SVG_CACHE.has(markup)) return SANITIZED_SVG_CACHE.get(markup) ?? null;
  const clean = sanitizeIconSvg(markup);
  if (SANITIZED_SVG_CACHE.size >= SANITIZED_SVG_CACHE_MAX) {
    const oldest = SANITIZED_SVG_CACHE.keys().next().value;
    if (oldest !== undefined) SANITIZED_SVG_CACHE.delete(oldest);
  }
  SANITIZED_SVG_CACHE.set(markup, clean);
  return clean;
}
if (defaultSet?.icons) {
  registerLocalSet("ion", defaultSet);
}
