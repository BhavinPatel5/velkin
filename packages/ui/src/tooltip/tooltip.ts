import { html, LitElement, type PropertyValues } from "lit";
import { customElement, property, query } from "lit/decorators.js";
import { ifDefined } from "lit/directives/if-defined.js";
import { HoverHandoff } from "../internals/controllers/hover-handoff.js";
import { PopoverController } from "../internals/controllers/popover-controller.js";
import { OVERLAY_PRESET_DEFAULTS } from "../internals/controllers/popover-presets.js";
import { isComposedWithin, releaseFocusWithin } from "../internals/utils/focus.js";
import {
  motionDurationMs,
  POPOVER_PRESET_DURATION_BASE,
  readMotionDurationMs,
  readThemeTimeMs,
  resolvePopoverDurationMs,
} from "../internals/utils/motion.js";
import { slotOrPropVisible } from "../internals/utils/slot.js";
import { findFocusableDescendant } from "../internals/utils/menu.js";
import { tooltipStyles } from "./tooltip.style.js";
import type {
  VuTooltipAlign,
  VuTooltipOpenChangeDetail,
  VuTooltipPlacement,
  VuTooltipSize,
  VuTooltipTrigger,
} from "./tooltip.types.js";
import { withComponentPresets } from "../internals/controllers/preset-controller.js";
import { ignoreNestedOpenEvents } from "../internals/utils/nested-open-events.js";

export type {
  VuTooltipAlign,
  VuTooltipOpenChangeDetail,
  VuTooltipPlacement,
  VuTooltipSize,
  VuTooltipTrigger,
} from "./tooltip.types.js";

const VIEWPORT_PAD = 8;
/** Gap between trigger and bubble in px (system constant). */
const TOOLTIP_OFFSET_PX = 6;

/**
 * @element vu-tooltip
 *
 * @summary A tooltip component with smart placement and hover or click triggers.
 *
 * @status stable
 * @since 0.1.0
 *
 * @documentation https://velkinui.com/docs/components/tooltip
 * @dependency popover-controller
 *
 * @uiVModel open vu-open-change detail=open
 *
 * @slot - Trigger content (button, icon, text).
 * @slot tooltip - Tooltip body; when empty, the `label` prop is shown.
 *
 * @csspart trigger - Wrapper around the default slot.
 * @csspart surface - Positioned popover shell (`popover="manual"`).
 * @csspart content - Bubble surface with padding and optional arrow.
 *
 * @cssproperty --tooltip-panel-bg - Bubble background (overlay token).
 * @cssproperty --tooltip-panel-fg - Bubble foreground.
 * @cssproperty --tooltip-border-color - Bubble stroke; matches the arrow when `arrow` is set.
 * @cssproperty --tooltip-arrow-offset - Arrow position along the attached edge (px from start).
 * @cssproperty --tooltip-arrow-edge-pad - Minimum inset from bubble corners for the arrow.
 * @cssproperty --tooltip-radius - Bubble corner radius (default scales with `size`: ~5 / 6 / 8px help-tag corners).
 * @cssproperty --tooltip-pad-block - Block padding inside the bubble.
 * @cssproperty --tooltip-pad-inline - Inline padding inside the bubble.
 * @cssproperty --tooltip-font-size - Type scale for tooltip copy.
 * @cssproperty --tooltip-max-width - Max inline size of the bubble.
 * @cssproperty --tooltip-left - Physical viewport `left` (PopoverController).
 * @cssproperty --tooltip-top - Physical viewport `top` (PopoverController).
 *
 * @property {boolean} open - Whether the tooltip is visible.
 * @property {VuTooltipPlacement} placement - Preferred side before collision flip.
 * @property {VuTooltipAlign} align - Alignment along the trigger edge.
 * @property {VuTooltipTrigger} trigger - `hover`, `click`, or `both`.
 * @property {string} label - Plain-text fallback when the `tooltip` slot is empty.
 * @property {VuTooltipSize} size - Padding and type scale.
 * @property {boolean} arrow - Draws a placement arrow on the bubble.
 * @property {boolean} interactive - Allows focus / click interaction with tooltip content (the open bubble is always hoverable).
 * @property {boolean} noAutoTrigger - Disables hover/click/focus auto triggers; use methods only.
 * @property {number} delay - Hover/focus dwell time (ms) before open; omit for theme `--vu-tooltip-delay`.
 * @property {number} closeDelay - Ms after pointer/focus leaves before close; omit for `--vu-tooltip-close-delay`.
 * @property {boolean} block - Stretches the trigger to the container width.
 *
 * @method show - Sets `open` to true.
 * @method hide - Sets `open` to false (immediate; ignores `closeDelay`).
 * @method toggle - Toggles `open`.
 *
 * @fires {CustomEvent<void>} vu-open - When the tooltip begins opening.
 * @fires {CustomEvent<void>} vu-close - When the tooltip begins closing.
 * @fires {CustomEvent<VuTooltipOpenChangeDetail>} vu-open-change - When `open` changes (including via methods).
 */
@customElement("vu-tooltip")
@withComponentPresets
export class VuTooltip extends LitElement {
  static override styles = tooltipStyles;

  private static _idSeq = 0;

  /** Whether the tooltip is visible. */
  @property({ type: Boolean, reflect: true }) open = false;
  /** Preferred side before collision flip. */
  @property({ type: String, reflect: true }) placement: VuTooltipPlacement = "top";
  /** Alignment along the trigger edge. */
  @property({ type: String, reflect: true }) align: VuTooltipAlign = "center";
  /** `hover`, `click`, or `both`. */
  @property({ type: String, reflect: true }) trigger: VuTooltipTrigger = "hover";
  /** Plain-text fallback when the `tooltip` slot is empty. */
  @property({ type: String }) label = "";
  /** Padding and type scale. */
  @property({ type: String, reflect: true }) size: VuTooltipSize = "md";
  /** Draws a placement arrow on the bubble. */
  @property({ type: Boolean, reflect: true }) arrow = false;
  /** Allows pointer interaction with tooltip content. */
  @property({ type: Boolean, reflect: true }) interactive = false;
  /** Disables hover/click/focus auto triggers; use methods only. */
  @property({ type: Boolean, reflect: true }) noAutoTrigger = false;
  /** Hover/focus dwell time (ms) before open; omit for theme `--vu-tooltip-delay`. */
  @property({ type: Number }) delay?: number;
  /** Ms after pointer/focus leaves before close; omit for theme `--vu-tooltip-close-delay`. */
  @property({ type: Number }) closeDelay?: number;
  /** Stretches the trigger to the container width. */
  @property({ type: Boolean, reflect: true }) block = false;

  @query('[part="trigger"]')
  private _triggerEl?: HTMLElement;

  @query('[part="surface"]')
  private _surfaceEl?: HTMLElement;

  private readonly _tooltipId = `vu-tooltip-${++VuTooltip._idSeq}`;
  private _ready = false;
  private _syncingFromController = false;
  private _openTimer: ReturnType<typeof setTimeout> | null = null;
  private _hideDelayTimer: ReturnType<typeof setTimeout> | null = null;
  private _arrowSyncTimer: ReturnType<typeof setTimeout> | null = null;
  private _arrowSyncRaf = 0;

  /** From one trigger to the next, the bubble moves over instead of closing and opening. */
  private readonly _handoff = new HoverHandoff(this, {
    getTrigger: () => this._triggerEl,
    getSurface: () => this._surfaceEl,
    close: () => this.hide(),
  });

  private readonly _popover = new PopoverController(this, {
    getAnchor: () => this._triggerEl ?? null,
    getPopover: () => this._surfaceEl ?? null,
    cssVarLeft: "--tooltip-left",
    cssVarTop: "--tooltip-top",
    cssVarWidth: "--tooltip-width",
    getPlacement: () => this.placement,
    getAlign: () => this.align,
    getGap: () => TOOLTIP_OFFSET_PX,
    getPadding: () => VIEWPORT_PAD,
    getMatchAnchorWidth: () => false,
    getMaxWidthToViewport: () => true,
    getMaxWidthMode: () => "cap",
    getFlip: () => true,
    getFlipOrder: () => [],
    getPreset: () => (this._handoff.active ? "none" : OVERLAY_PRESET_DEFAULTS.tooltip),
    getCloseOnEscape: () => true,
    getEscapeRequiresFocus: () => false,
    getCloseOnOutside: () => true,
    getRestoreFocusOnClose: () => false,
    animateReposition: false,
    getRepositionMs: () => motionDurationMs(readMotionDurationMs(this, "normal")),
    respectReducedMotion: true,
    onOpenChange: (next) => {
      this._handoff.sync(next);
      this._syncingFromController = true;
      if (this.open !== next) this.open = next;
      this._syncingFromController = false;
      this._emitOpenChange(next);
      if (next) {
        this._scheduleArrowOffsetSync();
      } else {
        this._clearArrowSyncTimer();
        this._clearArrowSyncRaf();
      }
    },
    onPosition: () => this._queueArrowOffsetSync(),
  });

  private get _hasContent(): boolean {
    return slotOrPropVisible(this, "tooltip", this.label);
  }

  private get _describedBy(): string | undefined {
    return this.open && this._hasContent ? this._tooltipId : undefined;
  }

  /** Slotted native control this tooltip wrote `aria-description` onto (cleared on change). */
  private _describedControl: HTMLElement | null = null;

  private _slottedContent(): Element[] {
    return [...this.querySelectorAll(':scope > [slot="tooltip"]')];
  }

  /** Slotted text changed in place fires no `slotchange`. */
  private _textObserver: MutationObserver | null = null;

  private _watchSlottedText(): void {
    this._textObserver?.disconnect();
    if (!this.isConnected || typeof MutationObserver === "undefined") return;
    for (const node of this._slottedContent()) {
      this._textObserver ??= new MutationObserver(() => this._syncControlDescription());
      this._textObserver.observe(node, { characterData: true, childList: true, subtree: true });
    }
  }

  /** Plain text of the bubble: slotted `tooltip` content, else `label`. */
  private _descriptionText(): string {
    const slotted = this._slottedContent()
      .map((node) => node.textContent?.trim() ?? "")
      .filter(Boolean)
      .join(" ");
    return slotted || this.label.trim();
  }

  /**
   * First light-DOM focusable in the default slot. `vu-*` hosts are skipped: their focusable
   * control lives in their own shadow root, which this tooltip cannot describe from outside.
   */
  private _resolveDescribedControl(): HTMLElement | null {
    const slot = this.shadowRoot?.querySelector<HTMLSlotElement>("slot:not([name])");
    for (const el of slot?.assignedElements({ flatten: true }) ?? []) {
      if (!(el instanceof HTMLElement)) continue;
      /* `vu-button` forwards host `aria-description` to its inner `<button>`. */
      if (el.localName === "vu-button") return el;
      const control = findFocusableDescendant(el);
      if (control && !control.localName.includes("-")) return control;
    }
    return null;
  }

  /**
   * The wrapper's shadow-scoped `aria-describedby` never reaches the focused slotted control
   * (cross-root IDREF), so expose the text on the control itself — open or closed.
   */
  private _syncControlDescription(): void {
    const next = this.isConnected ? this._resolveDescribedControl() : null;
    const text = next && this._hasContent ? this._descriptionText() : "";
    const prev = this._describedControl;
    if (prev && (prev !== next || !text)) {
      prev.removeAttribute("aria-description");
      this._describedControl = null;
    }
    if (!next || !text) return;
    /* Respect a description the consumer manages on the control. */
    if (
      next !== this._describedControl &&
      (next.hasAttribute("aria-description") || next.hasAttribute("aria-describedby"))
    ) {
      return;
    }
    if (next.getAttribute("aria-description") !== text) {
      next.setAttribute("aria-description", text);
    }
    this._describedControl = next;
  }

  private _onDescriptionSlotChange = (): void => {
    this._watchSlottedText();
    this._syncControlDescription();
  };

  override willUpdate(changed: PropertyValues<this>): void {
    // Nothing to show → stay closed. Clamp here, not in updated(): a write there schedules a
    // second update from inside the first (Lit change-in-update).
    if (changed.has("open") && this.open && !this._hasContent) {
      this.open = false;
    }
    if (changed.has("open") && changed.get("open") === true && !this.open) {
      releaseFocusWithin(this._surfaceEl);
    }
  }

  constructor() {
    super();
    ignoreNestedOpenEvents(this);
  }

  override connectedCallback(): void {
    super.connectedCallback();
    // Re-attach after a DOM move (keyed list, keep-alive, portal): firstUpdated does not run again.
    if (this.hasUpdated && !this._ready) this._activate();
  }

  override firstUpdated(): void {
    this._activate();
  }

  private _activate(): void {
    this._onDescriptionSlotChange();
    this._popover.refreshTargets();
    this._ready = true;
    if (this.open) {
      this._applyOpenToController(false);
    }
  }

  override disconnectedCallback(): void {
    this._clearOpenTimer();
    this._clearHideDelayTimer();
    this._clearArrowSyncTimer();
    this._clearArrowSyncRaf();
    if (this._popover.open) {
      try {
        this._popover.closePopover("api");
      } catch {}
    }
    this._ready = false;
    super.disconnectedCallback();
    this._onDescriptionSlotChange();
  }

  override updated(changed: PropertyValues<this>): void {
    if (this._popover.open && (changed.has("placement") || changed.has("align"))) {
      this._popover.position();
    }

    if (this._popover.open && (changed.has("arrow") || changed.has("size"))) {
      this._queueArrowOffsetSync();
    }

    if (changed.has("label") && changed.get("label") !== undefined) {
      this._syncControlDescription();
    }

    if (changed.has("open")) {
      const previous = changed.get("open") as boolean;
      this._applyOpenToController(previous);
    }
  }

  /** Sets `open` to true. */
  show(): void {
    if (!this._hasContent) return;
    this.open = true;
  }

  /** Sets `open` to false (immediate; ignores `closeDelay`). */
  hide(): void {
    this._clearHideDelayTimer();
    this.open = false;
  }

  /** Toggles `open`. */
  toggle(): void {
    if (this.open) this.hide();
    else this.show();
  }

  private _applyOpenToController(previousOpen: boolean): void {
    if (!this._ready || this._syncingFromController) return;
    // `open` without content is clamped in willUpdate.
    if (this.open && !this._popover.open) {
      this._popover.openPopover();
      this._handoff.play();
      return;
    }
    if (!this.open && (previousOpen || this._popover.open)) {
      this._popover.closePopover("api");
    }
  }

  private _emitOpenChange(open: boolean): void {
    this.dispatchEvent(
      new CustomEvent(open ? "vu-open" : "vu-close", {
        bubbles: true,
        composed: true,
      }),
    );
    this.dispatchEvent(
      new CustomEvent<VuTooltipOpenChangeDetail>("vu-open-change", {
        detail: { open },
        bubbles: true,
        composed: true,
      }),
    );
  }

  private _scheduleArrowOffsetSync(): void {
    if (!this.arrow) return;
    this._clearArrowSyncTimer();
    this._queueArrowOffsetSync();

    const ms = resolvePopoverDurationMs(this, "open", POPOVER_PRESET_DURATION_BASE.enter);
    if (ms > 0) {
      this._arrowSyncTimer = setTimeout(() => {
        this._arrowSyncTimer = null;
        this._queueArrowOffsetSync();
      }, ms + 16);
    }
  }

  private _queueArrowOffsetSync(): void {
    if (!this.arrow || !this.open || this._arrowSyncRaf) return;
    this._arrowSyncRaf = requestAnimationFrame(() => {
      this._arrowSyncRaf = 0;
      this._syncArrowOffset();
    });
  }

  private _clearArrowSyncRaf(): void {
    if (!this._arrowSyncRaf) return;
    cancelAnimationFrame(this._arrowSyncRaf);
    this._arrowSyncRaf = 0;
  }

  private _clearArrowSyncTimer(): void {
    if (this._arrowSyncTimer !== null) {
      clearTimeout(this._arrowSyncTimer);
      this._arrowSyncTimer = null;
    }
  }

  private _visualAlign(side: string): VuTooltipAlign {
    const align = this.align;
    if (side !== "top" && side !== "bottom") return align;
    if (getComputedStyle(this._triggerEl ?? this).direction !== "rtl") return align;
    if (align === "start") return "end";
    if (align === "end") return "start";
    return align;
  }

  /** Keep the arrow on the aligned edge when the trigger center sits outside the bubble. */
  private _arrowOffsetAlongEdge(
    unclamped: number,
    size: number,
    inset: number,
    align: VuTooltipAlign,
  ): number {
    const max = Math.max(inset, size - inset);
    if (unclamped >= inset && unclamped <= max) return unclamped;
    if (align === "start") return inset;
    if (align === "end") return max;
    return Math.max(inset, Math.min(max, unclamped));
  }

  private _syncArrowOffset(): void {
    if (!this.arrow || !this.open) return;

    const trigger = this._triggerEl;
    const content = this._surfaceEl?.querySelector('[part="content"]') as HTMLElement | null;
    if (!trigger || !content) return;

    const anchor = trigger.getBoundingClientRect();
    const panel = content.getBoundingClientRect();
    const hostStyles = getComputedStyle(this);
    const panelLeft = Number.parseFloat(hostStyles.getPropertyValue("--tooltip-left")) || 0;
    const panelTop = Number.parseFloat(hostStyles.getPropertyValue("--tooltip-top")) || 0;
    const side = this._popover.meta.place;
    const align = this._visualAlign(side);
    const arrowBox = Number.parseFloat(hostStyles.getPropertyValue("--tooltip-arrow-box")) || 8;
    const edgePad = Math.max(
      Number.parseFloat(hostStyles.getPropertyValue("--tooltip-arrow-edge-pad")) || 12,
      arrowBox,
    );

    let offset: number;
    if (side === "top" || side === "bottom") {
      const inset = Math.min(edgePad, panel.width / 2);
      offset = this._arrowOffsetAlongEdge(
        anchor.left + anchor.width / 2 - panelLeft,
        panel.width,
        inset,
        align,
      );
    } else {
      const inset = Math.min(edgePad, panel.height / 2);
      offset = this._arrowOffsetAlongEdge(
        anchor.top + anchor.height / 2 - panelTop,
        panel.height,
        inset,
        align,
      );
    }

    const next = `${offset}px`;
    if (this.style.getPropertyValue("--tooltip-arrow-offset") === next) return;
    this.style.setProperty("--tooltip-arrow-offset", next);
  }

  private _clearOpenTimer(): void {
    if (this._openTimer !== null) {
      clearTimeout(this._openTimer);
      this._openTimer = null;
    }
  }

  private _clearHideDelayTimer(): void {
    if (this._hideDelayTimer !== null) {
      clearTimeout(this._hideDelayTimer);
      this._hideDelayTimer = null;
    }
  }

  /** `slide`: a pointer came from a neighbour (`null`: no hand-off, as for a tap). */
  private _scheduleOpen(slide: boolean | null): void {
    if (this.noAutoTrigger) return;
    if (this.open || this._popover.open) {
      this._handoff.stay();
      this._clearOpenTimer();
      return;
    }
    this._clearOpenTimer();
    if (slide !== null && this._hasContent && this._handoff.take(slide)) {
      this.show();
      return;
    }
    const ms =
      this.delay !== undefined
        ? Math.max(0, this.delay)
        : readThemeTimeMs(this, "tooltip-delay", 600);
    if (ms > 0) {
      this._openTimer = setTimeout(() => {
        this._openTimer = null;
        this.show();
      }, ms);
    } else {
      this.show();
    }
  }

  private _scheduleHideAfterLeave(): void {
    this._clearHideDelayTimer();
    if (this.open) this._handoff.leave();
    const ms =
      this.closeDelay !== undefined
        ? Math.max(0, this.closeDelay)
        : readThemeTimeMs(this, "tooltip-close-delay", 500);
    if (ms > 0) {
      this._hideDelayTimer = setTimeout(() => {
        this._hideDelayTimer = null;
        this.hide();
      }, ms);
    } else {
      this.hide();
    }
  }

  private _pointerOpenTrigger(): boolean {
    return this.trigger === "hover" || this.trigger === "both";
  }

  private _clickOpenTrigger(): boolean {
    return this.trigger === "click" || this.trigger === "both";
  }

  /** A press dismissed the tag; it stays closed until the pointer leaves the trigger. */
  private _pressSuppressed = false;

  private _onTriggerPointerEnter = (event: PointerEvent): void => {
    if (!this._pointerOpenTrigger() || this._pressSuppressed) return;
    this._clearHideDelayTimer();
    this._scheduleOpen(event.pointerType === "touch" ? null : true);
  };

  /* Help tags vanish the moment the control is pressed (a hover-only tooltip; click and
     interactive tooltips keep their own behaviour). */
  private _onTriggerPointerDown = (event: PointerEvent): void => {
    if (this.noAutoTrigger || this.trigger !== "hover" || this.interactive) return;
    const insideSurface = event
      .composedPath()
      .some((node) => node instanceof HTMLElement && node.getAttribute("part") === "surface");
    if (insideSurface) return;
    this._pressSuppressed = true;
    this._clearOpenTimer();
    this.hide();
  };

  private _onTriggerPointerLeave = (event: PointerEvent): void => {
    this._pressSuppressed = false;
    if (this.noAutoTrigger || !this._pointerOpenTrigger()) return;
    const related = event.relatedTarget;
    if (this.interactive && related instanceof Node && this._surfaceEl?.contains(related)) {
      return;
    }
    this._clearOpenTimer();
    this._scheduleHideAfterLeave();
  };

  private _onTriggerFocusIn = (): void => {
    if (!this._pointerOpenTrigger() || this._pressSuppressed) return;
    this._clearHideDelayTimer();
    this._scheduleOpen(false);
  };

  private _onTriggerFocusOut = (event: FocusEvent): void => {
    if (this.noAutoTrigger || !this._pointerOpenTrigger()) return;
    const related = event.relatedTarget;
    if (this.interactive && related instanceof Node && this._surfaceEl?.contains(related)) {
      return;
    }
    this._clearOpenTimer();
    this._scheduleHideAfterLeave();
  };

  private _onTriggerClick = (event: Event): void => {
    if (this.noAutoTrigger || !this._clickOpenTrigger()) return;
    const path = event.composedPath();
    const insideSurface = path.some(
      (node) => node instanceof HTMLElement && node.getAttribute("part")?.includes("content"),
    );
    if (insideSurface) {
      event.stopPropagation();
      return;
    }
    this.toggle();
  };

  /** WCAG 1.4.13 hoverable: reaching the bubble (e.g. across the gap) cancels a pending hide. */
  private _onSurfacePointerEnter = (): void => {
    if (this.noAutoTrigger || !this._pointerOpenTrigger()) return;
    this._clearHideDelayTimer();
    this._handoff.stay();
  };

  private _onSurfacePointerLeave = (event: PointerEvent): void => {
    if (this.noAutoTrigger || !this._pointerOpenTrigger()) return;
    // Back onto the trigger (the bubble is its descendant, so no new `pointerenter` fires there).
    const related = event.relatedTarget;
    if (
      related instanceof Node &&
      isComposedWithin(this, related) &&
      !(this._surfaceEl && isComposedWithin(this._surfaceEl, related))
    ) {
      return;
    }
    this._scheduleHideAfterLeave();
  };

  private _stopContentClick = (event: Event): void => {
    event.stopPropagation();
  };

  override render() {
    /* eslint-disable lit-a11y/click-events-have-key-events, lit-a11y/accessible-name -- trigger wraps slotted focusable content (focusin/focusout cover keyboard); tooltip text is the slotted content */
    return html`
      <div
        part="trigger"
        aria-describedby=${ifDefined(this._describedBy)}
        @pointerenter=${this._onTriggerPointerEnter}
        @pointerleave=${this._onTriggerPointerLeave}
        @pointerdown=${this._onTriggerPointerDown}
        @focusin=${this._onTriggerFocusIn}
        @focusout=${this._onTriggerFocusOut}
        @click=${this._onTriggerClick}
      >
        <slot @slotchange=${this._onDescriptionSlotChange}></slot>

        <div
          part="surface"
          popover="manual"
          id=${this._tooltipId}
          role="tooltip"
          aria-hidden=${ifDefined(this.open ? undefined : "true")}
          @toggle=${this._popover.onToggle}
          @pointerenter=${this._onSurfacePointerEnter}
          @pointerleave=${this._onSurfacePointerLeave}
        >
          <div part="content" @click=${this._stopContentClick}>
            <slot name="tooltip" @slotchange=${this._onDescriptionSlotChange}>${this.label}</slot>
          </div>
        </div>
      </div>
    `;
    /* eslint-enable lit-a11y/click-events-have-key-events, lit-a11y/accessible-name */
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "vu-tooltip": VuTooltip;
  }
}
