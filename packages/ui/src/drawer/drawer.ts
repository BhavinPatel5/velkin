import { localized } from "@lit/localize";
import { html, LitElement, nothing, type PropertyValues } from "lit";
import { customElement, property, query } from "lit/decorators.js";
import { msg, str } from "../internals/utils/localize.js";
import { when } from "lit/directives/when.js";
import { classMap } from "lit/directives/class-map.js";
import { ifDefined } from "lit/directives/if-defined.js";
import {
  isTopDismissible,
  registerDismissible,
  unregisterDismissible,
} from "../internals/utils/dismissible-stack.js";
import {
  activateFocusTrap,
  queryOverlayInitialFocus,
  type FocusTrapHandle,
} from "../internals/utils/focus-trap.js";
import {
  getDeepActiveElement,
  releaseFocusWithin,
  returnFocusFrom,
} from "../internals/utils/focus.js";
import { lockDialogScroll, unlockDialogScroll } from "../internals/utils/dialog-scroll-lock.js";
import { resolveIsRtl } from "../internals/utils/dir.js";
import { cssVarToPx } from "../internals/utils/size-resolver.js";
import { readMotionEasing } from "../internals/utils/motion.js";
import { hasLightChildrenInSlot } from "../internals/utils/slot.js";
import { ICONS } from "../internals/icon.js";
import { VuIcon } from "../icon/icon.js";
import { VuDivider } from "../divider/divider.js";
import { fadeScrim, resetScrim } from "../internals/utils/scrim.js";
import { devWarnMissingAccessibleName } from "../internals/utils/dev-warn.js";
import { defaultTruePresenceConverter } from "../internals/utils/boolean-attribute.js";
import { PopoverController } from "../internals/controllers/popover-controller.js";
import type { CloseReason } from "../internals/controllers/popover-controller.js";
import { AnimationController } from "../internals/controllers/animation-controller.js";
import { ScrollFocusController } from "../internals/controllers/scroll-focus-controller.js";
import {
  drawerMotionMs,
  drawerPopoverOptions,
  drawerSideToPlacement,
  type DrawerPopoverHost,
} from "./internals/drawer.popover.js";
import { drawerStyles } from "./drawer.style.js";
import { SheetDrag, snapPointSize, type SheetDragHost } from "./internals/drawer-sheet-drag.js";
import type {
  VuDrawerCloseDetail,
  VuDrawerCloseReason,
  VuDrawerSide,
  VuDrawerSize,
  VuDrawerSnapChangeDetail,
  VuDrawerSnapPoint,
} from "./drawer.types.js";
import { withComponentPresets } from "../internals/controllers/preset-controller.js";
import { SlotPresenceController } from "../internals/controllers/slot-presence.js";
import { ignoreNestedOpenEvents } from "../internals/utils/nested-open-events.js";

export type {
  VuDrawerCloseDetail,
  VuDrawerCloseReason,
  VuDrawerSide,
  VuDrawerSize,
  VuDrawerSnapChangeDetail,
  VuDrawerSnapPoint,
} from "./drawer.types.js";

/**
 * @element vu-drawer
 *
 * @summary A drawer component with slide-in panel, backdrop, and focus trap.
 *
 * @status stable
 * @since 0.1.0
 *
 * @documentation https://velkinui.com/docs/components/drawer
 * @dependency vu-icon
 *
 * @uiVModel open vu-close sync=constant:false cancelable=true
 *
 * @slot header - Top region (title or toolbar).
 * @slot body - Main scrollable content.
 * @slot footer - Bottom actions region.
 *
 * @property {boolean} open - Whether the drawer is visible. Default: `false`.
 * @property {boolean} closable - Shows a dismiss control on the panel. Default: `false`.
 * @property {string} closeLabel - Accessible name for the dismiss control; empty uses locale catalog. Default: `""`.
 * @property {string} ariaLabel - Accessible name when the header slot is empty. Default: `""`.
 * @property {VuDrawerSide} side - Edge the panel slides in from; logical (`left` = inline-start, mirrored in RTL). `bottom` is an sheet: grabber, centred panel, drag-to-dismiss with momentum (reason `"drag"`). Default: `"left"`.
 * @property {VuDrawerSize} size - Padding scale for header, body, and footer. Default: `"md"`.
 * @property {boolean} divider - Hairlines between shown regions. Default: `false`.
 * @property {boolean} persistent - Blocks backdrop and Escape close. Default: `false`.
 * @property {boolean} closeOnEscape - Escape emits `vu-close` when topmost. Default: `true`.
 * @property {VuDrawerSnapPoint[]} snapPoints - Heights a bottom sheet can rest at, lowest first: fractions of the window (`0.5`) or CSS lengths (`"20rem"`). The grabber becomes a slider: drag or flick it, click it for the next height, or use the arrow keys. Default: `[]`.
 * @property {number} snapIndex - Index of the active snap point; also changes when the user resizes the sheet. Default: `0`.
 * @property {string} handleLabel - Accessible name of the grabber when there are snap points; empty uses the locale catalog. Default: `""`.
 * @property {boolean} handleOnly - Only the grabber drags the sheet, not its header. Default: `false`.
 * @property {boolean} detached - Insets the panel from the window edges and rounds all its corners. Default: `false`.
 *
 * @method show - Sets `open` to true.
 * @method hide - Sets `open` to false.
 * @method toggle - Toggles `open`.
 * @method focus - Focuses the panel container.
 *
 * @fires {CustomEvent<VuDrawerCloseDetail>} vu-close - Cancelable close intent; parent sets `open` false when not prevented.
 * @fires {CustomEvent<VuDrawerSnapChangeDetail>} vu-snap-change - The user moved the sheet to another snap point.
 * @fires {CustomEvent<void>} vu-open - When the drawer begins opening.
 * @fires {CustomEvent<void>} vu-afteropen - After the open transition finishes.
 * @fires {CustomEvent<void>} vu-afterclose - After the close transition finishes.
 *
 * @csspart overlay - Backdrop behind the panel.
 * @csspart panel - Sliding surface.
 * @csspart grabber-zone - Drag area at the top of a bottom sheet (`side="bottom"`).
 * @csspart grabber - The small capsule handle inside the grabber zone.
 * @csspart close-button - Dismiss control when `closable`.
 * @csspart header - Header slot wrapper.
 * @csspart header-divider - Hairline below the header when `divider` is set.
 * @csspart body - Body slot wrapper.
 * @csspart footer-divider - Hairline above the footer when `divider` is set.
 * @csspart footer - Footer slot wrapper.
 *
 * @cssproperty --drawer-surface-bg - Panel background (overlay material, `var(--vu-color-overlay)`).
 * @cssproperty --drawer-surface-fg - Panel foreground.
 * @cssproperty --drawer-header-pad - Header padding.
 * @cssproperty --drawer-body-pad - Body padding.
 * @cssproperty --drawer-footer-pad - Footer padding.
 * @cssproperty --drawer-radius - Inner (content-side) corner radius. Default: `0px`, or `var(--vu-radius-overlay)` when `detached`; the edge-attached corners stay square.
 * @cssproperty --drawer-fill - Panel fill mix; `var(--vu-surface-fill)`: opaque unless the app opts into `[data-glass]`.
 * @cssproperty --drawer-width - Panel inline size.
 * @cssproperty --drawer-height - Panel block size.
 * @cssproperty --drawer-backdrop-color - Backdrop fill; use `transparent` to undim.
 * @cssproperty --drawer-inset - Distance of a `detached` panel from the window edges.
 * @cssproperty --drawer-close-size - Dismiss control hit box (defaults to dense overlay size).
 * @cssproperty --drawer-close-icon-size - Dismiss glyph scale inside the hit box.
 */
@customElement("vu-drawer")
@localized()
@withComponentPresets
export class VuDrawer extends LitElement implements DrawerPopoverHost {
  /* Marks filled slots on the host so empty regions hide in every engine. */
  private readonly slotPresence = new SlotPresenceController(this);
  static override styles = drawerStyles;

  static dependencies: Record<string, CustomElementConstructor> = {
    "vu-icon": VuIcon,
    "vu-divider": VuDivider,
  };

  private static _idCounter = 0;
  private readonly _idBase = VuDrawer._idCounter++;
  private readonly _headerId = `vu-drw-h-${this._idBase}`;
  private readonly _bodyId = `vu-drw-b-${this._idBase}`;

  /** Whether the drawer is visible. */
  @property({ type: Boolean, reflect: true })
  open = false;

  /** Shows the dismiss control on the panel. */
  @property({ type: Boolean, reflect: true })
  closable = false;

  /** Accessible name for the dismiss control; empty uses locale catalog. */
  @property({ type: String })
  closeLabel = "";

  /** Accessible name when the header slot is empty. */
  @property({ type: String })
  override ariaLabel = "";

  /** Host `aria-label` names the inner dialog (the `ariaLabel` prop maps to `arialabel`). */
  static override get observedAttributes(): string[] {
    return [...super.observedAttributes, "aria-label"];
  }

  override attributeChangedCallback(name: string, old: string | null, value: string | null): void {
    super.attributeChangedCallback(name, old, value);
    if (name === "aria-label" && old !== value) this.requestUpdate();
  }

  /** Edge the panel slides in from. */
  @property({ type: String, reflect: true })
  side: VuDrawerSide = "left";

  /** Padding scale for header, body, and footer. */
  @property({ type: String, reflect: true })
  size: VuDrawerSize = "md";

  /** Hairlines between shown regions. */
  @property({ type: Boolean, reflect: true })
  divider = false;

  /** Blocks backdrop and Escape close. */
  @property({ type: Boolean, reflect: true })
  persistent = false;

  /** Escape emits `vu-close` when topmost. */
  @property({ type: Boolean, reflect: true, converter: defaultTruePresenceConverter })
  closeOnEscape = true;

  /** Heights a bottom sheet can rest at, lowest first. */
  @property({ type: Array })
  snapPoints: VuDrawerSnapPoint[] = [];

  /** Index of the active snap point. */
  @property({ type: Number })
  snapIndex = 0;

  /** Accessible name of the grabber when there are snap points; empty uses the locale catalog. */
  @property({ type: String })
  handleLabel = "";

  /** Only the grabber drags the sheet, not its header. */
  @property({ type: Boolean, reflect: true })
  handleOnly = false;

  /** Insets the panel from the window edges and rounds all its corners. */
  @property({ type: Boolean, reflect: true })
  detached = false;

  @query(".panel")
  panelElement?: HTMLElement;

  @query(".edge-anchor")
  edgeAnchorElement?: HTMLElement;

  @query(".overlay")
  private _scrimElement?: HTMLElement;

  @query(".body")
  private _bodyElement?: HTMLElement;

  private _returnFocus: HTMLElement | null = null;
  private _focusTrap: FocusTrapHandle | null = null;
  private _openTimer: ReturnType<typeof setTimeout> | null = null;
  private _closeTimer: ReturnType<typeof setTimeout> | null = null;
  private _highlightAnimation: Animation | null = null;
  private _overlayActive = false;
  private _syncingPopover = false;
  /** Carries a detached panel over its inset while the shared sheet motion moves it by its own size. */
  private _insetSlide: Animation | null = null;
  private readonly _motion = new AnimationController(this);
  private readonly _bodyScroll = new ScrollFocusController(this, () => this._bodyElement);
  private readonly _popover: PopoverController;
  private readonly _sheetDrag: SheetDrag;

  constructor() {
    super();
    ignoreNestedOpenEvents(this);
    /* Live view of the drawer for the sheet drag: arrow getters read the current props. */
    const sheetHost = Object.defineProperties(
      {
        requestDragClose: () => this._requestDragClose(),
        snapSizes: () => this._snapSizes(),
        commitSnap: (index: number) => this._commitSnap(index),
      },
      {
        enabled: { get: () => this.side === "bottom" },
        panelElement: { get: () => this.panelElement ?? null },
        persistent: { get: () => this.persistent },
      },
    ) as SheetDragHost;
    this._sheetDrag = new SheetDrag(sheetHost);
    this._popover = new PopoverController(this, drawerPopoverOptions(this));
  }

  onChromeSlotChange = (): void => {
    this._bodyScroll.refresh();
    this.requestUpdate();
  };

  focusPanel(): void {
    this.panelElement?.focus();
  }

  onPopoverOpenChange(open: boolean, _meta: { reason: CloseReason }): void {
    if (this._syncingPopover) return;
    this._syncingPopover = true;
    if (this.open !== open) this.open = open;
    /* Scrim: normal + enter easing in, exit + exit easing out (scrim.ts). */
    fadeScrim(this._scrimElement, open, { scope: this });
    if (this.detached) this._slideInset(open);
    if (open) {
      this._onOpen();
    } else {
      this._onClose();
    }
    this._syncingPopover = false;
  }

  private get _hasSnaps(): boolean {
    return this.side === "bottom" && !!this.snapPoints?.length;
  }

  /** Active snap point, whatever `snapIndex` holds. */
  private get _snap(): number {
    const last = this.snapPoints.length - 1;
    return Math.min(last, Math.max(0, Math.round(this.snapIndex) || 0));
  }

  private get _hasHeader(): boolean {
    return hasLightChildrenInSlot(this, "header");
  }

  private get _hasBody(): boolean {
    return hasLightChildrenInSlot(this, "body");
  }

  private get _hasFooter(): boolean {
    return hasLightChildrenInSlot(this, "footer");
  }

  private get _labelledBy(): string | undefined {
    return this._hasHeader ? this._headerId : undefined;
  }

  private get _describedBy(): string | undefined {
    return this._hasBody ? this._bodyId : undefined;
  }

  private get _ariaLabel(): string | undefined {
    if (this._labelledBy) return undefined;
    const label = this.ariaLabel.trim() || this.getAttribute("aria-label")?.trim() || "";
    return label.length > 0 ? label : undefined;
  }

  override willUpdate(changed: PropertyValues<this>): void {
    /* Move focus out before render paints aria-hidden on the panel. */
    if (changed.has("open") && changed.get("open") === true && !this.open) {
      this._releaseFocusBeforeHide();
    }
  }

  private _releaseFocusBeforeHide(): void {
    releaseFocusWithin(this.panelElement, this._returnFocus);
    this._focusTrap?.deactivate({ restoreFocus: false });
    this._focusTrap = null;
  }

  override connectedCallback(): void {
    super.connectedCallback();
    /* Opened while detached: `updated` skipped it, so run the open setup with the next update. */
    if (this.hasUpdated && this.open && !this._popover.open) this.requestUpdate("open", false);
  }

  override disconnectedCallback(): void {
    this._clearTimers();
    if (this._popover.open) {
      /* A move in the page is not a close: `open` stays, and `connectedCallback` opens again. */
      this._syncingPopover = true;
      void this._popover.closePopover("api");
      this._syncingPopover = false;
    }
    if (this._overlayActive) {
      this._finishClose();
    } else {
      this._teardownOverlay();
    }
    super.disconnectedCallback();
  }

  override updated(changed: PropertyValues<this>): void {
    if (changed.has("open") && !this._syncingPopover) {
      if (this.open && !this._popover.open) {
        /* Removed before this update ran: locking now would leave the page locked for good. */
        if (!this.isConnected) return;
        void this._popover.openPopover();
      } else if (!this.open && this._popover.open) {
        void this._popover.closePopover("api");
      }
    }
    if (changed.has("side") && this._popover.open) {
      this._popover.refreshTargets();
    }
    if (changed.has("snapIndex") || changed.has("snapPoints") || changed.has("side")) {
      this._applySnap(changed.has("snapIndex") && this.open && !changed.has("open"));
    }
  }

  /** Opens the drawer (`open = true`). */
  show(): void {
    this.open = true;
  }

  /** Closes the drawer (`open = false`). */
  hide(): void {
    this.open = false;
  }

  /** Toggles `open`. */
  toggle(): void {
    this.open = !this.open;
  }

  /** Focuses the panel container. */
  override focus(options?: FocusOptions): void {
    this.panelElement?.focus(options);
  }

  private _onOpen(): void {
    if (this._overlayActive) {
      /* Reopened during the close window: cancel the pending finish so it cannot tear down
         the reopened drawer, and treat it as a fresh open for lifecycle events. */
      if (this._closeTimer === null) return;
      this._clearTimers();
      this._setupOverlay();
      this._emitLifecycle("vu-open");
      this._scheduleAfterOpen();
      return;
    }
    this._overlayActive = true;
    this._sheetDrag.reset();
    devWarnMissingAccessibleName(
      this,
      !this._labelledBy && !this._ariaLabel,
      "Set `ariaLabel` or provide a `header` slot with visible title text.",
    );
    this._returnFocus = getDeepActiveElement() as HTMLElement | null;
    lockDialogScroll(this);
    this._setupOverlay();
    this._emitLifecycle("vu-open");
    this._scheduleAfterOpen();
  }

  private _onClose(): void {
    if (!this._overlayActive) return;
    this._clearTimers();
    this._scheduleAfterClose();
  }

  private _setupOverlay(): void {
    registerDismissible({
      host: this,
      onDismiss: () => {
        if (!isTopDismissible(this)) return;
        this._emitCloseIntent("escape");
      },
      canDismiss: () => this.open && !this.persistent && this.closeOnEscape,
    });

    const panel = this.panelElement;
    if (!panel) return;

    this._focusTrap?.deactivate();
    this._focusTrap = activateFocusTrap(panel, {
      returnFocus: this._returnFocus,
      initialFocus: this._hasSnaps ? this._initialFocus(panel) : null,
    });
    this._focusIntoPanelWhenShown();
  }

  /** First control of the content; the resize handle before it is not what the sheet opened for. */
  private _initialFocus(panel: HTMLElement): HTMLElement {
    if (!this._hasSnaps) return queryOverlayInitialFocus(panel) ?? panel;
    const regions = [...panel.querySelectorAll<HTMLElement>(".header, .body, .footer")];
    const found = regions.map((region) => queryOverlayInitialFocus(region)).filter((el) => !!el);
    return found.find((el) => el.hasAttribute("autofocus")) ?? found[0] ?? panel;
  }

  /** The popover panel stays `visibility: hidden` until its reveal frame, so the trap's initial
      focus can fail; once the panel is shown, move focus in if it is still outside. */
  private _focusIntoPanelWhenShown(): void {
    if (typeof requestAnimationFrame !== "function") return;
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        const panel = this.panelElement;
        if (!this.open || !panel) return;
        const active = getDeepActiveElement() as Node | null;
        if (active && (panel.contains(active) || this.contains(active))) return;
        this._initialFocus(panel).focus();
      }),
    );
  }

  private _teardownOverlay(): void {
    unregisterDismissible(this);
    this._focusTrap?.deactivate({ restoreFocus: false });
    this._focusTrap = null;
    /* Owner-scoped: a never-opened drawer that disconnects cannot release another overlay's lock. */
    unlockDialogScroll(this);
    this._restoreFocus();
  }

  private _scheduleAfterOpen(): void {
    this._clearTimers();
    const ms = drawerMotionMs(this.panelElement ?? this, "open");
    if (ms === 0) {
      this._emitLifecycle("vu-afteropen");
      return;
    }
    this._openTimer = setTimeout(() => this._emitLifecycle("vu-afteropen"), ms);
  }

  private _scheduleAfterClose(): void {
    const ms = drawerMotionMs(this.panelElement ?? this, "close");
    if (ms === 0) {
      this._finishClose();
      return;
    }
    this._closeTimer = setTimeout(() => this._finishClose(), ms);
  }

  private _finishClose(): void {
    this._overlayActive = false;
    this._sheetDrag.reset();
    this._insetSlide?.cancel();
    this._insetSlide = null;
    resetScrim(this._scrimElement);
    this._teardownOverlay();
    if (!this.open) this._emitLifecycle("vu-afterclose");
  }

  private _clearTimers(): void {
    if (this._openTimer !== null) {
      clearTimeout(this._openTimer);
      this._openTimer = null;
    }
    if (this._closeTimer !== null) {
      clearTimeout(this._closeTimer);
      this._closeTimer = null;
    }
  }

  private _emitLifecycle(name: string): void {
    if (!this.isConnected) return;
    this.dispatchEvent(new CustomEvent(name, { bubbles: true, composed: true }));
  }

  private _snapSizes(): number[] {
    if (!this._hasSnaps) return [];
    const tallest =
      window.innerHeight - 2 * (this.detached ? cssVarToPx(this, "--drawer-inset", 0) : 0);
    return this.snapPoints.map((point) => {
      const size = snapPointSize(point);
      let px = Number.parseFloat(size);
      if (size.endsWith("dvh")) px = (px / 100) * window.innerHeight;
      else if (!/^[\d.]+px$/.test(size)) {
        const panel = this.panelElement!;
        panel.style.setProperty("--drawer-snap-probe", size);
        px = cssVarToPx(panel, "--drawer-snap-probe", px || tallest);
        panel.style.removeProperty("--drawer-snap-probe");
      }
      return Math.min(px, tallest);
    });
  }

  private _applySnap(animate: boolean): void {
    const panel = this.panelElement;
    if (!panel) return;
    const from = animate && this._hasSnaps ? panel.getBoundingClientRect().height : 0;
    if (this._hasSnaps) {
      panel.style.setProperty("--drawer-snap-size", snapPointSize(this.snapPoints[this._snap]!));
    } else {
      panel.style.removeProperty("--drawer-snap-size");
    }
    if (from) this._sheetDrag.settle(from);
  }

  /** The user chose a snap point: by drag, click or key. */
  private _commitSnap(index: number): void {
    if (index === this._snap) {
      this._sheetDrag.settle();
      return;
    }
    this.snapIndex = index;
    this.dispatchEvent(
      new CustomEvent<VuDrawerSnapChangeDetail>("vu-snap-change", {
        detail: { index, snapPoint: this.snapPoints[index]! },
        bubbles: true,
        composed: true,
      }),
    );
  }

  private _onHandleClick = (): void => {
    if (this._sheetDrag.consumeClick()) return;
    this._commitSnap((this._snap + 1) % this.snapPoints.length);
  };

  private _onHandleKeyDown = (event: KeyboardEvent): void => {
    const last = this.snapPoints.length - 1;
    let next: number;
    if (event.key === "ArrowUp") next = Math.min(last, this._snap + 1);
    else if (event.key === "ArrowDown") next = Math.max(0, this._snap - 1);
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = last;
    else if (event.key === "Enter" || event.key === " ") next = (this._snap + 1) % (last + 1);
    else return;
    event.preventDefault();
    if (next !== this._snap) this._commitSnap(next);
  };

  private _slideInset(open: boolean): void {
    this._insetSlide?.cancel();
    this._insetSlide = null;
    const panel = this.panelElement;
    const duration = drawerMotionMs(panel ?? this, open ? "open" : "close");
    if (!panel || duration === 0) return;
    const side = drawerSideToPlacement(this.side, resolveIsRtl(this));
    const dragged = this._sheetDrag.offset;
    const away =
      side === "top"
        ? `0 calc(var(--drawer-inset) + ${dragged}px)`
        : `calc(var(--drawer-inset) * ${side === "right" ? -1 : 1}) 0`;
    const play = (): void => {
      if (this.open !== open) return;
      this._insetSlide = this._motion.animate(
        panel,
        open
          ? [{ translate: away }, { translate: "0 0" }]
          : [{ translate: `0 ${dragged}px` }, { translate: away }],
        {
          duration,
          easing: readMotionEasing(this, open ? "enter" : "leave"),
          fill: open ? "none" : "forwards",
        },
      );
    };
    /* The panel is revealed, and its own motion starts, on the next frame. */
    if (open) requestAnimationFrame(play);
    else play();
  }

  /** Drag release asked to dismiss: resolves true when the parent actually closed the drawer. */
  private async _requestDragClose(): Promise<boolean> {
    if (!this._emitCloseIntent("drag")) return false;
    await this.updateComplete;
    return !this.open;
  }

  private _emitCloseIntent(reason: VuDrawerCloseReason): boolean {
    const allowed = this.dispatchEvent(
      new CustomEvent<VuDrawerCloseDetail>("vu-close", {
        detail: { reason },
        bubbles: true,
        composed: true,
        cancelable: true,
      }),
    );
    return allowed;
  }

  private _highlightPanel(): void {
    const panel = this.panelElement;
    if (!panel) return;

    this._highlightAnimation?.cancel();
    this._highlightAnimation = this._motion.highlightPulse(panel, {
      scale: 1.02,
      transformPrefix: "translateX(0)",
    });
  }

  private _restoreFocus(): void {
    const target = this._returnFocus;
    this._returnFocus = null;
    returnFocusFrom(this, target);
  }

  private _onOverlayClick = (): void => {
    if (this.persistent) {
      this._highlightPanel();
      return;
    }
    this._emitCloseIntent("backdrop");
  };

  private _stopPanelClick = (event: Event): void => {
    event.stopPropagation();
  };

  private _handleName(): string {
    return (
      this.handleLabel.trim() ||
      msg("Sheet height", { desc: "Accessible name of the handle that resizes a bottom sheet." })
    );
  }

  private _handleValue(): string {
    return msg(str`${this._snap + 1} of ${this.snapPoints.length}`, {
      id: "vu-drawer-snap-position",
      desc: "Which of its heights a bottom sheet is at.",
    });
  }

  override render() {
    const snaps = this._hasSnaps;
    const scrolls = this.open && this._bodyScroll.active;
    return html`
      <div class="edge-anchor" aria-hidden="true"></div>

      <div
        class="overlay"
        part="overlay"
        aria-hidden="true"
        tabindex="-1"
        @click=${this._onOverlayClick}
      ></div>

      <div
        class=${classMap({ panel: true, snaps })}
        part="panel"
        popover="manual"
        @toggle=${this._popover.onToggle}
        role=${ifDefined(this.open ? "dialog" : undefined)}
        aria-modal=${ifDefined(this.open ? "true" : undefined)}
        aria-hidden=${ifDefined(this.open ? undefined : "true")}
        tabindex=${ifDefined(this.open ? "-1" : undefined)}
        aria-label=${ifDefined(this.open ? this._ariaLabel : undefined)}
        aria-labelledby=${ifDefined(this.open ? this._labelledBy : undefined)}
        aria-describedby=${ifDefined(this.open ? this._describedBy : undefined)}
        @click=${this._stopPanelClick}
      >
        ${when(
          this.side === "bottom",
          () => html`
            <div
              class="grabber-zone"
              part="grabber-zone"
              role=${snaps ? "slider" : nothing}
              tabindex=${snaps ? "0" : nothing}
              aria-orientation=${snaps ? "vertical" : nothing}
              aria-label=${snaps ? this._handleName() : nothing}
              aria-valuemin=${snaps ? 1 : nothing}
              aria-valuemax=${snaps ? this.snapPoints.length : nothing}
              aria-valuenow=${snaps ? this._snap + 1 : nothing}
              aria-valuetext=${snaps ? this._handleValue() : nothing}
              @click=${snaps ? this._onHandleClick : nothing}
              @keydown=${snaps ? this._onHandleKeyDown : nothing}
              @pointerdown=${this._sheetDrag.onPointerDown}
              @pointermove=${this._sheetDrag.onPointerMove}
              @pointerup=${this._sheetDrag.onPointerUp}
              @pointercancel=${this._sheetDrag.onPointerUp}
            >
              <span class="grabber" part="grabber" aria-hidden="true"></span>
            </div>
          `,
        )}
        <div
          part="header"
          id=${ifDefined(this._labelledBy)}
          class="header"
          @pointerdown=${this.handleOnly ? nothing : this._sheetDrag.onPointerDown}
          @pointermove=${this._sheetDrag.onPointerMove}
          @pointerup=${this._sheetDrag.onPointerUp}
          @pointercancel=${this._sheetDrag.onPointerUp}
        >
          <slot name="header" @slotchange=${this.onChromeSlotChange}></slot>
        </div>
        <vu-divider part="header-divider" ?hidden=${!this.divider}></vu-divider>

        <div
          part="body"
          id=${ifDefined(this._hasBody ? this._bodyId : undefined)}
          class="body"
          role=${scrolls ? "group" : nothing}
          aria-label=${scrolls ? (this._ariaLabel ?? nothing) : nothing}
          aria-labelledby=${scrolls ? (this._labelledBy ?? nothing) : nothing}
          tabindex=${scrolls ? "0" : nothing}
          ?data-scroll-region=${scrolls}
        >
          <slot name="body" @slotchange=${this.onChromeSlotChange}></slot>
        </div>

        <vu-divider part="footer-divider" ?hidden=${!this.divider}></vu-divider>
        <div part="footer" class="footer">
          <slot name="footer" @slotchange=${this.onChromeSlotChange}></slot>
        </div>

        ${when(
          this.closable,
          () => html`
            <button
              type="button"
              class="close-button"
              part="close-button"
              aria-label=${
                this.closeLabel.trim() ||
                msg("Close", { id: "nu.close", desc: "Accessible name for a dismiss control." })
              }
              @click=${() => this._emitCloseIntent("close-button")}
            >
              <vu-icon icon=${ICONS.close}></vu-icon>
            </button>
          `,
        )}
      </div>
    `;
  }
}
declare global {
  interface HTMLElementTagNameMap {
    "vu-drawer": VuDrawer;
  }
}
