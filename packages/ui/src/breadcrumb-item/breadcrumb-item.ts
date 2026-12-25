import { html, LitElement, nothing } from "lit";
import { customElement, property } from "lit/decorators.js";
import type { VuBreadcrumbSize } from "../breadcrumb/breadcrumb.types.js";
import { breadcrumbItemStyles } from "./breadcrumb-item.style.js";
import type { VuBreadcrumbItemActivateDetail } from "./breadcrumb-item.types.js";
import { withComponentPresets } from "../internals/controllers/preset-controller.js";
import { safeUrl } from "../internals/utils/safe-url.js";
import { ICONS } from "../internals/icon.js";
import { VuIcon } from "../icon/icon.js";
import { SlotPresenceController } from "../internals/controllers/slot-presence.js";

export type { VuBreadcrumbItemActivateDetail } from "./breadcrumb-item.types.js";

/** Hoisted chevron separator — never re-allocated per render. */
const SEPARATOR_ICON = html`<vu-icon icon=${ICONS.chevronRight} aria-hidden="true"></vu-icon>`;

/**
 * @element vu-breadcrumb-item
 *
 * @summary A breadcrumb item component for use inside `<vu-breadcrumb>`.
 *
 * @status stable
 * @since 0.1.0
 *
 * @documentation https://velkinui.com/docs/components/breadcrumb
 * @dependency vu-icon
 *
 * @slot - The visible text / label for the segment.
 * @slot start - Optional leading icon or marker (rendered before the text).
 *
 * @property {string} href - When set, the segment renders as an `<a>` link. Empty → renders as `<span>`.
 * @property {boolean} current - Marks this as the current page. Renders as `<span>` with `aria-current="page"` regardless of `href`.
 * @property {boolean} disabled - Non-interactive, visually dimmed. Click events are not dispatched.
 * @property {string} target - Forwarded to the `<a>` (e.g. `"_blank"`).
 * @property {string} rel - Forwarded to the `<a>` (e.g. `"noopener noreferrer"`).
 *
 * @csspart base - Wrapper layout (separator + start icon + text).
 * @csspart separator - The leading chevron separator (mirrors in RTL); auto-hidden when the parent flags this item as `[first]`.
 * @csspart start - Wrapper around the optional leading icon slot.
 * @csspart link - The interactive `<a>` or static `<span>` element.
 * @csspart content - The text wrapper that handles truncation.
 *
 * @cssproperty --breadcrumb-font-size - Font size; size-preset attribute (`sm | md | lg`) sets it.
 * @cssproperty --breadcrumb-item-gap - Gap between separator, start icon, and text.
 *
 * @fires {CustomEvent<VuBreadcrumbItemActivateDetail>} vu-activate - Cancellable; dispatched when an interactive item is activated. `preventDefault()` to take over routing.
 *
 * The parent `<vu-breadcrumb>` mirrors `size`, the `[first]` marker, and `[hidden]` (for collapsed items) onto every child via attribute forwarding — those attributes are reserved and will be reset by the parent on every reactive update. Don't set them yourself.
 */
@customElement("vu-breadcrumb-item")
@withComponentPresets
export class VuBreadcrumbItem extends LitElement {
  /* Marks filled slots on the host so empty regions hide in every engine. */
  private readonly slotPresence = new SlotPresenceController(this);
  static override styles = breadcrumbItemStyles;

  static dependencies: Record<string, CustomElementConstructor> = {
    "vu-icon": VuIcon,
  };

  /** Renders as an `<a>` when set; otherwise renders as a `<span>`. */
  @property({ type: String })
  href = "";

  /** Marks this segment as the current page (`aria-current="page"`, never a link). */
  @property({ type: Boolean, reflect: true })
  current = false;

  /** Disables the segment — non-interactive, dimmed. */
  @property({ type: Boolean, reflect: true })
  disabled = false;

  /** Forwarded to the `<a>` element. */
  @property({ type: String })
  target = "";

  /** Forwarded to the `<a>` element. */
  @property({ type: String })
  rel = "";

  /** @internal Size mirrored from the parent `<vu-breadcrumb>`. */
  @property({ type: String, reflect: true })
  size: VuBreadcrumbSize = "md";

  /**
   * @internal Set by a disabled parent `<vu-breadcrumb>`: non-interactive (no link, no tab stop) without
   * touching the item's own `disabled` or adding a second dim layer. Reflected (`groupdisabled`) so
   * the item's CSS can un-stack opacity without `:host-context`.
   */
  @property({ type: Boolean, reflect: true })
  groupDisabled = false;

  /** @internal Parent sets this on the first visible item to hide the separator. */
  @property({ type: Boolean, reflect: true })
  first = false;

  /** Whether the segment is interactive (renders as an `<a>` and dispatches `vu-activate`). */
  private get _isInteractive(): boolean {
    return !this.current && !this.disabled && !this.groupDisabled && this._safeHref !== undefined;
  }

  /** `href` when relative or a safe scheme; `undefined` for empty or blocked (`javascript:` etc.) URLs. */
  private get _safeHref(): string | undefined {
    return safeUrl(this.href, { source: "vu-breadcrumb-item" });
  }

  private _onClick = (event: MouseEvent): void => {
    if (!this._isInteractive) return;
    const detail: VuBreadcrumbItemActivateDetail = {
      href: this.href,
      originalEvent: event,
    };
    const ev = new CustomEvent<VuBreadcrumbItemActivateDetail>("vu-activate", {
      detail,
      bubbles: true,
      composed: true,
      cancelable: true,
    });
    const allowed = this.dispatchEvent(ev);
    if (!allowed) event.preventDefault();
  };

  override render() {
    const href = this._safeHref;
    const interactive =
      !this.current && !this.disabled && !this.groupDisabled && href !== undefined;
    const body = html`
      <span part="start">
        <slot name="start"></slot>
      </span>
      <span part="content"><slot></slot></span>
    `;

    return html`
      <span part="separator" aria-hidden="true">${SEPARATOR_ICON}</span>
      ${
        interactive
          ? html`<a
              part="link"
              href=${href ?? nothing}
              target=${this.target || nothing}
              rel=${this.rel || nothing}
              @click=${this._onClick}
            >
              ${body}
            </a>`
          : html`<span
              part="link"
              aria-current=${this.current ? "page" : nothing}
              aria-disabled=${this.disabled || (this.groupDisabled && !this.current) ? "true" : nothing}
            >
              ${body}
            </span>`
      }
    `;
  }
}
declare global {
  interface HTMLElementTagNameMap {
    "vu-breadcrumb-item": VuBreadcrumbItem;
  }
}
