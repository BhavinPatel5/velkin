import { html, LitElement, type PropertyValues } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import { VuIcon } from "../icon/icon.js";
import { ICONS } from "../internals/icon.js";
import { accordionItemStyles } from "./accordion-item.style.js";
import { releaseFocusWithin } from "../internals/utils/focus.js";
import type {
  VuAccordionItemBeforeOpenChangeDetail,
  VuAccordionItemHeadingLevel,
  VuAccordionItemOpenChangeDetail,
  VuAccordionItemOpenChangeSource,
} from "./accordion-item.types.js";
import { withComponentPresets } from "../internals/controllers/preset-controller.js";
import { SlotPresenceController } from "../internals/controllers/slot-presence.js";
import { ignoreNestedOpenEvents } from "../internals/utils/nested-open-events.js";

export type {
  VuAccordionItemBeforeOpenChangeDetail,
  VuAccordionItemHeadingLevel,
  VuAccordionItemOpenChangeDetail,
  VuAccordionItemOpenChangeSource,
} from "./accordion-item.types.js";

/** One chevron; CSS rotates it 180deg while open (no glyph swap). */
const DEFAULT_EXPAND_ICON = html`<vu-icon icon=${ICONS.chevronDown}></vu-icon>`;

/**
 * @element vu-accordion-item
 *
 * @summary A collapsible accordion item component with a header trigger and body panel.
 *
 * @status stable
 * @since 0.1.0
 *
 * @documentation https://velkinui.com/docs/components/accordion
 * @dependency vu-icon
 *
 * @uiVModel open vu-open-change detail=open
 *
 * @slot start - Leading visual before the title group.
 * @slot title - Primary header content.
 * @slot sub-title - Secondary header content.
 * @slot expand-icon - Trailing control; rotates 180deg while expanded unless `collapse-icon` is slotted.
 * @slot collapse-icon - Optional trailing control shown instead of `expand-icon` while expanded.
 * @slot body - Collapsible body content.
 *
 * @property {boolean} open - Whether the item is expanded. Default: `false`.
 * @property {boolean} disabled - Prevents interaction. Default: `false`.
 * @property {VuAccordionItemHeadingLevel} headingLevel - `aria-level` of the heading that wraps the header button (1–6; attribute `headinglevel`). Default: `3`.
 *
 * @method expand - Expands and emits `vu-open-change` when state changes.
 * @method collapse - Collapses and emits `vu-open-change` when state changes.
 * @method toggle - Toggles open state and emits `vu-open-change`.
 *
 * @fires {CustomEvent<VuAccordionItemBeforeOpenChangeDetail>} vu-before-open-change - Cancelable; before a user / `expand()` / `collapse()` / `toggle()` change. `preventDefault()` keeps the current state.
 * @fires {CustomEvent<VuAccordionItemOpenChangeDetail>} vu-open-change - After open state changes (`source`: `"item"` or `"group"`).
 *
 * @csspart item - Item root wrapper.
 * @csspart heading - `role="heading"` wrapper around the header trigger.
 * @csspart header - Interactive header trigger.
 * @csspart start - Leading visual wrapper.
 * @csspart title - Primary title wrapper.
 * @csspart sub-title - Secondary title wrapper.
 * @csspart icon - Expand or collapse icon wrapper.
 * @csspart body - Collapsible body container.
 */
@customElement("vu-accordion-item")
@withComponentPresets
export class VuAccordionItem extends LitElement {
  /* Marks filled slots on the host so empty regions hide in every engine. */
  private readonly slotPresence = new SlotPresenceController(this);
  static override styles = accordionItemStyles;

  static dependencies: Record<string, CustomElementConstructor> = {
    "vu-icon": VuIcon,
  };

  /** Whether the item is expanded. */
  @property({ type: Boolean, reflect: true })
  open = false;

  /** Prevents interaction and toggling. */
  @property({ type: Boolean, reflect: true })
  disabled = false;

  /** `aria-level` of the heading wrapping the header button (APG accordion pattern). Clamped to 1–6. */
  @property({ type: Number })
  headingLevel: VuAccordionItemHeadingLevel = 3;

  /** A slotted `collapse-icon` swaps in while open; otherwise the expand glyph rotates. */
  @state()
  private _hasCollapseIcon = false;

  private _onCollapseSlotChange = (e: Event): void => {
    const slot = e.target as HTMLSlotElement;
    this._hasCollapseIcon = slot.assignedNodes({ flatten: true }).length > 0;
  };

  /** Auto-generated fallback id; used only when the host has no `id` attribute set. */
  private static _idCounter = 0;
  private _autoId = `vu-acc-${VuAccordionItem._idCounter++}`;

  constructor() {
    super();
    ignoreNestedOpenEvents(this);
  }

  /** Header id derived from the host `id` (preferred for SSR determinism) or the auto fallback. */
  private get _headerId(): string {
    return `${this.id || this._autoId}-h`;
  }

  /** Body region id derived from the host `id` or the auto fallback. */
  private get _bodyId(): string {
    return `${this.id || this._autoId}-b`;
  }

  /** Expands when collapsed (unless a `vu-before-open-change` listener cancels). */
  expand(): void {
    if (this.disabled || this.open) return;
    this._requestOpen(true);
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
    /* Move focus out of the body before aria-hidden paints on collapse. */
    if (changed.has("open") && changed.get("open") === true && !this.open) {
      const body = this.renderRoot.querySelector<HTMLElement>(".body");
      const header = this.renderRoot.querySelector<HTMLElement>('[part="header"]');
      releaseFocusWithin(body, header);
    }
  }

  /** Collapses when expanded (unless a `vu-before-open-change` listener cancels). */
  collapse(): void {
    if (this.disabled || !this.open) return;
    this._requestOpen(false);
  }

  /** Toggles open state (unless a `vu-before-open-change` listener cancels). */
  toggle(): void {
    if (this.disabled) return;
    this._requestOpen(!this.open);
  }

  /**
   * @internal Used by `<vu-accordion>` to apply group coordination. Sets `open` without the
   * cancelable pre-event and emits `vu-open-change` with `source: "group"` when it changed.
   */
  _applyGroupOpen(open: boolean): boolean {
    if (this.open === open) return false;
    this.open = open;
    this.dispatchToggleEvent("group");
    return true;
  }

  /** Asks listeners (and the parent accordion) first; applies and announces the change unless canceled. */
  private _requestOpen(open: boolean): void {
    const proceed = this.dispatchEvent(
      new CustomEvent<VuAccordionItemBeforeOpenChangeDetail>("vu-before-open-change", {
        bubbles: true,
        composed: true,
        cancelable: true,
        detail: { open },
      }),
    );
    if (!proceed || this.open === open) return;
    this.open = open;
    this.dispatchToggleEvent("item");
  }

  /** Dispatches bubbling, composed `vu-open-change` with the current `open`. */
  private dispatchToggleEvent(source: VuAccordionItemOpenChangeSource): void {
    this.dispatchEvent(
      new CustomEvent<VuAccordionItemOpenChangeDetail>("vu-open-change", {
        bubbles: true,
        composed: true,
        detail: { open: this.open, source },
      }),
    );
  }

  /** Normalized heading level (integer 1–6, default 3). */
  private get _ariaLevel(): string {
    const n = Math.trunc(Number(this.headingLevel));
    return String(Number.isFinite(n) ? Math.min(6, Math.max(1, n)) : 3);
  }

  /** Activates the header on Enter / Space; preventDefault avoids page scroll and accidental form submit. */
  private handleHeaderKeydown(e: KeyboardEvent): void {
    if (this.disabled) return;
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      this.toggle();
    }
  }

  override render() {
    return html`
      <div part="item">
        <div part="heading" role="heading" aria-level=${this._ariaLevel}>
          <div
            part="header"
            id=${this._headerId}
            role="button"
            aria-expanded=${this.open ? "true" : "false"}
            aria-controls=${this._bodyId}
            aria-disabled=${this.disabled ? "true" : "false"}
            tabindex=${this.disabled ? "-1" : "0"}
            @click=${this.toggle}
            @keydown=${this.handleHeaderKeydown}
          >
            <span part="start" aria-hidden="true">
              <slot name="start"></slot>
            </span>

            <div class="title-group">
              <span part="title">
                <slot name="title"></slot>
              </span>
              <span part="sub-title">
                <slot name="sub-title"></slot>
              </span>
            </div>

            <span part="icon" aria-hidden="true">
              <span class="icon-slot icon-expand" ?hidden=${this.open && this._hasCollapseIcon}>
                <slot name="expand-icon">${DEFAULT_EXPAND_ICON}</slot>
              </span>
              <span class="icon-slot" ?hidden=${!(this.open && this._hasCollapseIcon)}>
                <slot name="collapse-icon" @slotchange=${this._onCollapseSlotChange}></slot>
              </span>
            </span>
          </div>
        </div>

        <div
          class="body"
          id=${this._bodyId}
          role="region"
          aria-labelledby=${this._headerId}
          aria-hidden=${this.open ? "false" : "true"}
          ?data-visible=${this.open}
          ?inert=${!this.open}
        >
          <div class="body-clip">
            <div part="body">
              <slot name="body"></slot>
            </div>
          </div>
        </div>
      </div>
    `;
  }
}
declare global {
  interface HTMLElementTagNameMap {
    "vu-accordion-item": VuAccordionItem;
  }
}
