import { html, LitElement, nothing, type PropertyValues } from "lit";
import { customElement, property } from "lit/decorators.js";
import { classMap } from "lit/directives/class-map.js";
import { hasLightChildrenInSlot } from "../internals/utils/slot.js";
import { badgeStyles } from "./badge.style.js";
import type { VuBadgeColor, VuBadgeOverlap, VuBadgePosition, VuBadgeSize } from "./badge.types.js";
import { defaultTruePresenceConverter } from "../internals/utils/boolean-attribute.js";
import { withComponentPresets } from "../internals/controllers/preset-controller.js";
import { RollingText } from "../internals/controllers/rolling-text.js";
import { devWarnInvalidPropValue } from "../internals/utils/dev-warn.js";
import {
  prefersReducedMotion,
  readMotionDurationMs,
  readMotionEasing,
} from "../internals/utils/motion.js";

export type { VuBadgeColor, VuBadgeOverlap, VuBadgePosition, VuBadgeSize } from "./badge.types.js";

const BADGE_POSITIONS: readonly VuBadgePosition[] = ["top-end", "bottom-end"];

const DOT_POP_ID = "vu-badge-dot";

/** Pre-RTL physical names still map to their logical equivalent. */
const LEGACY_POSITIONS: Readonly<Record<string, VuBadgePosition>> = {
  "top-right": "top-end",
  "bottom-right": "bottom-end",
};

/**
 * @element vu-badge
 *
 * @summary A badge component for counts, status dots, and overlay marks.
 *
 * @status stable
 * @since 0.1.0
 *
 * @documentation https://velkinui.com/docs/components/badge
 *
 * @slot - Anchor content the badge overlays.
 * @slot mark - Custom badge glyph; ignored when `dot` is true.
 *
 * @property {string} value - Count or short text fallback.
 * @property {number} max - Cap numeric values to `N+`; `0` disables. Default: `99`.
 * @property {boolean} dot - Pure-dot mode. Default: `false`.
 * @property {VuBadgeSize} size - Pill / dot scale. Default: `"md"`.
 * @property {VuBadgeColor} color - Intent palette; defaults to `"danger"` for count/alert marks. Default: `"danger"`.
 * @property {VuBadgePosition} position - Trailing corner anchor: `"top-end"` or `"bottom-end"` (logical — mirrors in RTL). Legacy `top-right` / `bottom-right` map to these; anything else falls back to `"top-end"`. Default: `"top-end"`.
 * @property {VuBadgeOverlap} overlap - `rectangular` straddles the bounding-box corner; `circular` sits on the edge of a round anchor (avatar, FAB); `auto` uses `circular` when the anchor is a round `vu-avatar`. Default: `"auto"`.
 * @property {boolean} show - Explicit visibility toggle. Default: `true`.
 * @property {boolean} hideOnZero - Auto-hides when numeric `value` is 0 (`hideonzero` attr). An empty `value` (dot / mark badges) is never treated as 0. Default: `false`.
 * @property {boolean} processing - Outward pulse animation. Default: `false`.
 * @property {boolean} disabled - Dims the badge. Default: `false`.
 * @property {string} label - Accessible name override (e.g. "5 unread messages").
 * @property {boolean} live - Announces changes through a polite `role="status"` live region. Opt-in: use it for one count that updates while the user works, not for static or per-row badges. Default: `false`.
 *
 * @csspart base - Wrapper holding anchor and badge.
 * @csspart badge - Overlaid pill or dot.
 *
 * @cssproperty --badge-bg - Surface color.
 * @cssproperty --badge-fg - Text or glyph color.
 * @cssproperty --badge-ring - Pulse color when `processing`.
 * @cssproperty --badge-min-size - Pill block-size / min inline-size.
 * @cssproperty --badge-dot-size - Status-dot diameter (8 / 10 / 12px by size).
 * @cssproperty --badge-px - Horizontal pill padding (block padding is 0; height from min-size).
 * @cssproperty --badge-font-size - Pill type size.
 * @cssproperty --badge-bordered-gap-color - Halo ring fill (always on) — must match the parent surface (defaults to page background).
 */
@customElement("vu-badge")
@withComponentPresets
export class VuBadge extends LitElement {
  static override styles = badgeStyles;

  /** Count or short text fallback. */
  @property({ type: String })
  value = "";

  /** Cap numeric values to `N+`; `0` disables. */
  @property({ type: Number })
  max = 99;

  /** Pure-dot mode. */
  @property({ type: Boolean, reflect: true })
  dot = false;

  /** Pill / dot scale. */
  @property({ type: String, reflect: true })
  size: VuBadgeSize = "md";

  /** Intent palette; defaults to `"danger"` for count/alert marks. */
  @property({ type: String, reflect: true })
  color: VuBadgeColor = "danger";

  /** Trailing corner anchor over slotted content (`top-end` | `bottom-end`). */
  @property({ type: String, reflect: true })
  position: VuBadgePosition = "top-end";

  /** `rectangular` (bounding-box corner), `circular` (round anchor edge) or `auto`. */
  @property({ type: String, reflect: true })
  overlap: VuBadgeOverlap = "auto";

  /** Explicit visibility toggle. */
  @property({ type: Boolean, converter: defaultTruePresenceConverter })
  show = true;

  /** Auto-hides when numeric `value` is 0. */
  @property({ type: Boolean })
  hideOnZero = false;

  /** Outward pulse animation. */
  @property({ type: Boolean, reflect: true })
  processing = false;

  /** Dims the badge. */
  @property({ type: Boolean, reflect: true })
  disabled = false;

  /** Accessible name override. */
  @property({ type: String })
  label = "";

  /** Opt-in polite live region (`role="status"`) that announces value changes. */
  @property({ type: Boolean })
  live = false;

  override willUpdate(changed: PropertyValues<this>): void {
    if (changed.has("position") && !BADGE_POSITIONS.includes(this.position)) {
      const legacy = LEGACY_POSITIONS[this.position as string];
      if (!legacy) {
        devWarnInvalidPropValue(this, "position", this.position, BADGE_POSITIONS, "top-end");
      }
      this.position = legacy ?? "top-end";
    }
    if (changed.has("disabled")) {
      if (this.disabled) {
        this.setAttribute("aria-disabled", "true");
      } else {
        this.removeAttribute("aria-disabled");
      }
    }
  }

  private readonly _roll = new RollingText(this);
  /** The badge showed after the last update: only then does its count roll or its dot pop. */
  private _wasVisible = false;

  override updated(changed: PropertyValues<this>): void {
    const visible = this._isVisible;
    if (visible && this._wasVisible && changed.has("color") && this._isDotMode) this._popDot();
    this._wasVisible = visible;
  }

  /** A status dot answers a new status; the badge's own `transform` keeps it in its corner. */
  private _popDot(): void {
    const dot = this.renderRoot.querySelector<HTMLElement>('[part="badge"]');
    if (typeof dot?.animate !== "function" || prefersReducedMotion()) return;
    const running = (dot.getAnimations?.() ?? []).filter((a) => a.id === DOT_POP_ID);
    const from = running.length ? getComputedStyle(dot).scale : "0.4";
    for (const a of running) a.cancel();
    dot.animate([{ scale: from }, { scale: "1" }], {
      id: DOT_POP_ID,
      duration: readMotionDurationMs(dot, "slow"),
      easing: readMotionEasing(dot, "pop"),
    });
  }

  private get _hasMarkSlot(): boolean {
    return hasLightChildrenInSlot(this, "mark");
  }

  /** True when the badge should render at all (combines `show` + `hideOnZero`). */
  private get _isVisible(): boolean {
    if (!this.show) return false;
    if (this.hideOnZero && this._valueText.trim() !== "") {
      const n = Number(this._valueText);
      if (!Number.isNaN(n) && n === 0) return false;
    }
    return true;
  }

  /** `value` as text; JS and Vue callers may pass a number or null. */
  private get _valueText(): string {
    return String(this.value ?? "");
  }

  /** Formatted text shown inside the pill — or empty string for dot mode. */
  private get _displayValue(): string {
    const text = this._valueText;
    if (this.dot || text === "") return "";
    const n = Number(text);
    if (!Number.isNaN(n) && this.max > 0 && n > this.max) {
      return `${this.max}+`;
    }
    return text;
  }

  /** True when the badge should render as a pure dot (no value, no slotted content, or `dot` forced). */
  private get _isDotMode(): boolean {
    if (this.dot) return true;
    return this._displayValue === "" && !this._hasMarkSlot;
  }

  /** Effective accessible name. Empty for decorative dots and icon-only badges; otherwise the displayed value. */
  private get _accessibleLabel(): string {
    if (this.label) return this.label;
    if (this._isDotMode || this._hasMarkSlot) return "";
    return this._displayValue;
  }

  private _onMarkSlotChange = (): void => {
    this.requestUpdate();
  };

  private _onAnchorSlotChange = (): void => {
    this.requestUpdate();
  };

  /** No anchor (no element or text in the default slot): the badge flows inline, like a sidebar count. */
  private get _isStandalone(): boolean {
    // SSR has no light DOM: render anchored; the client re-evaluates after hydration.
    if (typeof this.querySelector !== "function") return false;
    for (const node of Array.from(this.childNodes)) {
      if (node.nodeType === Node.ELEMENT_NODE && !(node as Element).hasAttribute("slot"))
        return false;
      if (node.nodeType === Node.TEXT_NODE && node.textContent?.trim()) return false;
    }
    return true;
  }

  /** Resolved overlap: `auto` is circular for a round `vu-avatar` anchor (its default radius). */
  private get _isCircularOverlap(): boolean {
    if (this.overlap === "circular") return true;
    if (this.overlap !== "auto") return false;
    // SSR has no light DOM to inspect: render the rectangular default; the client
    // re-evaluates after hydration.
    if (typeof this.querySelector !== "function") return false;
    const anchor = this.querySelector(":scope > :not([slot])");
    if (!anchor || anchor.localName !== "vu-avatar") return false;
    const radius = anchor.getAttribute("radius");
    return radius === null || radius === "full";
  }

  override render() {
    const display = this._displayValue;
    const isDot = this._isDotMode;
    const isVisible = this._isVisible;
    const accessibleLabel = this._accessibleLabel;
    const live = this.live;
    const digits = this._roll.render(display, undefined, isVisible && this._wasVisible);
    /* Without a live region an explicit `label` is read as visually hidden text (aria-label on a
       role-less span is prohibited) and the visible glyph is hidden from AT. */
    const hiddenLabel = !live && this.label ? this.label : "";

    const badgeClass = classMap({
      "is-dot": isDot,
      "is-hidden": !isVisible,
    });

    return html`
      <div
        part="base"
        class=${classMap({
          "overlap-circular": this._isCircularOverlap,
          standalone: this._isStandalone,
        })}
      >
        <slot @slotchange=${this._onAnchorSlotChange}></slot>
        <span
          part="badge"
          class=${badgeClass}
          role=${live ? "status" : nothing}
          aria-live=${live ? "polite" : nothing}
          aria-atomic=${live ? "true" : nothing}
          aria-label=${live && accessibleLabel ? accessibleLabel : nothing}
          aria-hidden=${isVisible ? "false" : "true"}
          >${hiddenLabel ? html`<span class="visually-hidden">${hiddenLabel}</span>` : nothing}<span
            class="mark"
            aria-hidden=${hiddenLabel ? "true" : nothing}
            >${
              isDot
                ? html`<slot name="mark" hidden @slotchange=${this._onMarkSlotChange}></slot>`
                : html`<slot name="mark" @slotchange=${this._onMarkSlotChange}
                    ><span class="count" ?data-rolling=${this._roll.active}
                      >${digits}${display}</span
                    ></slot
                  >`
            }</span
          ></span
        >
      </div>
    `;
  }
}
declare global {
  interface HTMLElementTagNameMap {
    "vu-badge": VuBadge;
  }
}
