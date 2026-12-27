import { html, LitElement, type PropertyValues } from "lit";
import { localized } from "@lit/localize";
import { customElement, property, query } from "lit/decorators.js";
import { HoverHandoff } from "../internals/controllers/hover-handoff.js";
import { HoverIntentController } from "../internals/controllers/hover-intent.js";
import { PopoverController } from "../internals/controllers/popover-controller.js";
import { OVERLAY_PRESET_DEFAULTS } from "../internals/controllers/popover-presets.js";
import { withComponentPresets } from "../internals/controllers/preset-controller.js";
import {
  registerDismissible,
  unregisterDismissible,
} from "../internals/utils/dismissible-stack.js";
import { getDeepActiveElement, isComposedWithin } from "../internals/utils/focus.js";
import { msg } from "../internals/utils/localize.js";
import { queryFocusableIn } from "../internals/utils/focus-trap.js";
import { findFocusableDescendant } from "../internals/utils/menu.js";
import { readThemeTimeMs } from "../internals/utils/motion.js";
import { hasLightChildrenInSlot } from "../internals/utils/slot.js";
import { hoverCardStyles } from "./hover-card.style.js";
import type {
  VuHoverCardAlign,
  VuHoverCardOpenChangeDetail,
  VuHoverCardPlacement,
} from "./hover-card.types.js";
import { ignoreNestedOpenEvents } from "../internals/utils/nested-open-events.js";

export type {
  VuHoverCardAlign,
  VuHoverCardOpenChangeDetail,
  VuHoverCardPlacement,
} from "./hover-card.types.js";

/** Gap between trigger and card in px, as on `vu-popover`; mirrored by `--hover-card-gap`. */
const GAP_PX = 8;
const VIEWPORT_PADDING_PX = 8;

/**
 * @element vu-hover-card
 *
 * @summary A hover card component that previews a link or name, with room for links and buttons.
 *
 * @status stable
 * @since 0.1.0
 *
 * @documentation https://velkinui.com/docs/components/hover-card
 * @dependency popover-controller
 *
 * @uiVModel open vu-open-change detail=open
 *
 * @slot - The trigger: a link or button, so the card can be reached with the keyboard.
 * @slot card - The preview. The card stays closed while this slot is empty.
 *
 * @property {boolean} open - Whether the card is showing. Default: `false`.
 * @property {VuHoverCardPlacement} placement - Preferred side before collision flip. Default: `"bottom"`.
 * @property {VuHoverCardAlign} align - Alignment along the trigger edge. Default: `"center"`.
 * @property {number} openDelay - Hover or focus time in ms before it opens; unset uses the theme `--vu-tooltip-delay`.
 * @property {number} closeDelay - Time in ms before it closes after pointer and focus leave; unset uses `--vu-tooltip-close-delay`.
 * @property {boolean} disabled - Keeps the card closed; the trigger still works. Default: `false`.
 * @property {string} label - Accessible name of the card; empty uses the locale catalog. Default: `""`.
 *
 * @method show - Opens the card now.
 * @method hide - Closes the card now; focus inside it goes back to the trigger.
 * @method toggle - Toggles `open`.
 *
 * @fires {CustomEvent<void>} vu-open - When the card begins opening.
 * @fires {CustomEvent<void>} vu-close - When the card begins closing.
 * @fires {CustomEvent<VuHoverCardOpenChangeDetail>} vu-open-change - When `open` changes.
 *
 * @csspart base - Wraps the trigger and the card.
 * @csspart surface - The positioned layer.
 * @csspart card - The painted panel.
 *
 * @cssproperty --hover-card-width - Card width; it never exceeds the viewport. Default: `20rem`.
 * @cssproperty --hover-card-padding - Inner padding; `0` for edge-to-edge media.
 */
@customElement("vu-hover-card")
@localized()
@withComponentPresets
export class VuHoverCard extends LitElement {
  static override styles = hoverCardStyles;

  /** Whether the card is showing. */
  @property({ type: Boolean, reflect: true }) open = false;
  /** Preferred side before collision flip. */
  @property({ type: String, reflect: true }) placement: VuHoverCardPlacement = "bottom";
  /** Alignment along the trigger edge. */
  @property({ type: String, reflect: true }) align: VuHoverCardAlign = "center";
  /** Hover or focus time in ms before it opens; unset uses the theme delay. */
  @property({ type: Number }) openDelay?: number;
  /** Time in ms before it closes after pointer and focus leave; unset uses the theme delay. */
  @property({ type: Number }) closeDelay?: number;
  /** Keeps the card closed; the trigger still works. */
  @property({ type: Boolean, reflect: true }) disabled = false;
  /** Accessible name of the card; empty uses the locale catalog. */
  @property({ type: String }) label = "";

  @query('[part="base"]') private _base?: HTMLElement;
  @query('[part="surface"]') private _surface?: HTMLElement;
  @query("slot:not([name])") private _triggerSlot?: HTMLSlotElement;

  private _ready = false;
  private _syncing = false;

  /** From one trigger to the next, the card moves over instead of closing and opening. */
  private readonly _handoff = new HoverHandoff(this, {
    getTrigger: () => this._anchor,
    getSurface: () => this._surface,
    close: () => this.hide(),
  });
  private _byPointer = false;

  private readonly _intent = new HoverIntentController(this, {
    isOpen: () => this.open,
    open: () => this.show(),
    close: () => this.hide(),
    openDelay: () =>
      this._handoff.take(this._byPointer) ? 0 : this._delay(this.openDelay, "tooltip-delay", 600),
    closeDelay: () => {
      /* Asked for once pointer and focus have both left the open card. */
      this._handoff.leave();
      return this._delay(this.closeDelay, "tooltip-close-delay", 500);
    },
    getSurface: () => this._surface ?? null,
    enabled: () => this._canOpen,
  });

  private readonly _popover = new PopoverController(this, {
    /* The trigger element itself: an inline wrapper is only as tall as its line of text. */
    getAnchor: () => this._anchor,
    getPopover: () => this._surface ?? null,
    cssVarLeft: "--hover-card-left",
    cssVarTop: "--hover-card-top",
    cssVarWidth: "--hover-card-anchor-width",
    getPlacement: () => this._side(),
    getAlign: () => this.align,
    gap: GAP_PX,
    padding: VIEWPORT_PADDING_PX,
    matchAnchorWidth: false,
    animateReposition: false,
    getPreset: () => (this._handoff.active ? "none" : OVERLAY_PRESET_DEFAULTS.menu),
    /* Escape goes through our own stack entry, which also hands focus back to the trigger. */
    closeOnEscape: false,
    closeOnOutside: true,
    restoreFocusOnClose: false,
    onOpenChange: (next) => {
      this._syncing = true;
      this.open = next;
      this._syncing = false;
      this._intent.cancel();
      this._handoff.sync(next);
      if (next) {
        registerDismissible({ host: this, onDismiss: () => this.hide() });
      } else {
        unregisterDismissible(this);
      }
      this._emit(next);
    },
  });

  private get _anchor(): HTMLElement | null {
    const trigger = this._triggerSlot?.assignedElements({ flatten: true })[0];
    return (trigger as HTMLElement | undefined) ?? this._base ?? null;
  }

  private get _canOpen(): boolean {
    return !this.disabled && hasLightChildrenInSlot(this, "card");
  }

  /** Beside the trigger only if the card fits on one side; otherwise it would cover the trigger. */
  private _side(): VuHoverCardPlacement {
    const { placement } = this;
    if (placement !== "left" && placement !== "right") return placement;
    const trigger = this._triggerSlot?.assignedElements({ flatten: true })[0] ?? this._base;
    if (!trigger || !this._surface) return placement;
    const { left, right } = trigger.getBoundingClientRect();
    const room = Math.max(left, window.innerWidth - right) - GAP_PX - VIEWPORT_PADDING_PX;
    return this._surface.offsetWidth > room ? "bottom" : placement;
  }

  private _delay(own: number | undefined, token: string, fallback: number): number {
    return own != null && Number.isFinite(own) ? own : readThemeTimeMs(this, token, fallback);
  }

  constructor() {
    super();
    ignoreNestedOpenEvents(this);
  }

  override connectedCallback(): void {
    super.connectedCallback();
    /* Moved in the DOM: firstUpdated does not run again. */
    if (this.hasUpdated) this._activate();
  }

  override disconnectedCallback(): void {
    if (this._popover.open) void this._popover.closePopover("api");
    this._ready = false;
    super.disconnectedCallback();
  }

  override willUpdate(changed: PropertyValues<this>): void {
    if (this.open && (changed.has("open") || changed.has("disabled")) && !this._canOpen) {
      this.open = false;
    }
    /* Before render hides the surface: focus must not be lost with it. */
    if (!this.open && this._popover.open) this._releaseFocus();
  }

  override firstUpdated(): void {
    this._activate();
  }

  override updated(changed: PropertyValues<this>): void {
    if (!this._ready) return;
    if (changed.has("open") || changed.has("disabled")) this._syncPopover();
    if (this._popover.open && (changed.has("placement") || changed.has("align"))) {
      this._popover.position();
    }
  }

  /** Opens the card now. */
  show(): void {
    if (this._canOpen) this.open = true;
  }

  /** Closes the card now; focus inside it goes back to the trigger. */
  hide(): void {
    this.open = false;
  }

  /** Toggles `open`. */
  toggle(): void {
    if (this.open) this.hide();
    else this.show();
  }

  private _activate(): void {
    this._ready = true;
    this._syncPopover();
  }

  private _syncPopover(): void {
    if (this._syncing || this.open === this._popover.open) return;
    if (this.open) {
      this._popover.openPopover();
      this._handoff.play();
    } else void this._popover.closePopover("api");
  }

  private _onPointerEnter = (event: PointerEvent): void => {
    this._byPointer = true;
    this._handoff.stay();
    this._intent.onPointerEnter(event);
  };

  private _onFocusIn = (event: FocusEvent): void => {
    this._byPointer = false;
    this._handoff.stay();
    this._intent.onFocusIn(event);
  };

  private _releaseFocus(): void {
    if (!this._surface || !isComposedWithin(this._surface, getDeepActiveElement())) return;
    const trigger = this._triggerSlot?.assignedElements({ flatten: true })[0];
    if (trigger instanceof HTMLElement) {
      this._intent.focusQuietly(findFocusableDescendant(trigger) ?? queryFocusableIn(trigger));
    }
    /* No focusable trigger to return to. */
    const active = getDeepActiveElement();
    if (active instanceof HTMLElement && isComposedWithin(this._surface, active)) active.blur();
  }

  private _emit(open: boolean): void {
    const init = { bubbles: true, composed: true };
    this.dispatchEvent(new CustomEvent(open ? "vu-open" : "vu-close", init));
    this.dispatchEvent(
      new CustomEvent<VuHoverCardOpenChangeDetail>("vu-open-change", { ...init, detail: { open } }),
    );
  }

  override render() {
    return html`<span
      part="base"
      @pointerenter=${this._onPointerEnter}
      @pointerleave=${this._intent.onPointerLeave}
      @pointerdown=${this._intent.onPointerDown}
      @focusin=${this._onFocusIn}
      @focusout=${this._intent.onFocusOut}
      ><slot></slot>
      <div part="surface" popover="manual" @toggle=${this._popover.onToggle}>
        <div
          part="card"
          role="group"
          aria-label=${
            this.label.trim() ||
            msg("Preview", {
              id: "vu-hover-card-preview",
              desc: "Accessible name of a hover card that previews its link.",
            })
          }
        >
          <slot name="card"></slot>
        </div></div
    ></span>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "vu-hover-card": VuHoverCard;
  }
}
