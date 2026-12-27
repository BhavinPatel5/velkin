import type { ReactiveController, ReactiveControllerHost } from "lit";
import {
  motionDurationMs,
  prefersReducedMotion,
  readMotionEasing,
  resolvePopoverDurationMs,
  resolvePopoverEasing,
  POPOVER_PRESET_DURATION_BASE,
} from "../utils/motion.js";
import { devWarnWaapiCssConflict } from "../utils/dev-warn.js";
import { getDeepActiveElement, isComposedWithin, releaseFocusWithin } from "../utils/focus.js";
import { registerDismissible, unregisterDismissible } from "../utils/dismissible-stack.js";
import {
  activateFocusTrap,
  queryOverlayInitialFocus,
  type FocusTrapHandle,
} from "../utils/focus-trap.js";
import {
  computePopoverOrigin,
  OVERLAY_PRESET_DEFAULTS,
  POPOVER_PRESET_REGISTRY,
  type PopoverPresetDef,
} from "./popover-presets.js";

export type PopoverSide = "top" | "bottom" | "left" | "right";
export type PopoverPlacement = PopoverSide | "auto";
export type PopoverAlign = "start" | "center" | "end";
export type MaxWidthMode = "cap" | "fill";
export type CloseReason = "api" | "toggle" | "escape" | "light-dismiss" | "group";
type ArrowAlign = "center" | "start" | "end";
type ScrollContainerMode = "auto" | "window";

/**
 * Named open/close animation presets. Library defaults per overlay role live in
 * `OVERLAY_PRESET_DEFAULTS` (`popover-presets.ts`): `scale` for menus, `chromeMenu` for
 * navbar / menubar / adaptive-bar flyouts, `fade` for tooltips, `sheet` for drawers and sheets.
 */
export type PopoverPreset =
  | "none"
  | "fade"
  | "scale"
  | "chromeMenu"
  | "sheet"
  | "slide"
  | "iosMenu"
  | "iosSheet"
  | "materialMenu"
  | "materialSheet"
  | "floaty"
  | "soft"
  | "sharp"
  | "blurIn"
  | "blurFade"
  | "zoomFromAnchor"
  | "zoomFromCorner"
  | "flip3d"
  | "card3d"
  | "tilt3d"
  | "depth3d"
  | "rotate3d"
  | "springy"
  | "bouncy"
  | "glide"
  | "pop"
  | "drop"
  | "grow";

export type PopoverPresetConfig = {
  enterPx?: number; // translate distance
  exitPx?: number;
  enterScale?: number;
  exitScale?: number;
  blurInPx?: number;
  blurOutPx?: number;
  perspectivePx?: number;
  rotateDeg?: number; // 3d rotation magnitude
  tiltDeg?: number; // 3d tilt magnitude
  origin?: "auto" | "anchor" | "center" | "corner";
  easingOpen?: string;
  easingClose?: string;
  enterDuration?: number;
  exitDuration?: number;
};

type PresetDef = PopoverPresetDef;

/** `aria-haspopup` values a dialog trigger may carry (vu-button forwards them to its inner control). */
type PopupTriggerHost = HTMLElement & {
  popupExpanded: boolean | null;
  popupType: "menu" | "listbox" | "dialog" | "true" | "";
};

/**
 * Opt-in dialog semantics for the surface (APG dialog / date-picker pattern). Every field is a
 * getter, read lazily (on render, open and close), so it may depend on host state set after construction.
 */
export type PopoverDialogOptions = {
  /** Element that opens the surface (`aria-haspopup="dialog"`, `aria-expanded`, `aria-controls`, focus return). Default: `getAnchor()`. */
  getTrigger?: () => HTMLElement | null;
  /** Accessible name written as `aria-label` on the surface; empty leaves labelling to the host (`aria-labelledby`). */
  getLabel?: () => string;
  /** `aria-modal="true"` on the surface. Default: false. */
  getModal?: () => boolean;
  /** Trap Tab / Shift+Tab inside the surface while open. Default: `getModal()`. */
  getTrapFocus?: () => boolean;
  /** Control focused when the surface is revealed. Default: `[autofocus]` / first non-dismiss focusable / the surface. */
  getInitialFocus?: () => HTMLElement | null;
  /**
   * Whether to move focus into the surface on reveal. Return false when the user is
   * typing in a field that opened the surface (e.g. a date input with focus-to-open),
   * so focus stays put. Default: true.
   */
  getMoveFocusOnOpen?: () => boolean;
};

export interface PopoverControllerOptions {
  // Required functions
  getAnchor: () => HTMLElement | null;
  getPopover: () => HTMLElement | null;

  // CSS variable names
  cssVarLeft?: string;
  cssVarTop?: string;
  cssVarWidth?: string;

  // ---------- Reactive Property Getters ----------
  // (Preferred - automatically update when component properties change)
  getPlacement?: () => PopoverPlacement;
  getAlign?: () => PopoverAlign;
  getGap?: () => number;
  /** Viewport edge inset (px) for flip/clamp math — not the popover element's CSS padding. */
  getPadding?: () => number;
  getMatchAnchorWidth?: () => boolean;
  getMaxWidthToViewport?: () => boolean;
  getMaxWidthMode?: () => MaxWidthMode;
  getFlip?: () => boolean;
  getFlipOrder?: () => PopoverSide[];
  /** When false, positions as a viewport bottom sheet instead of anchoring to the trigger. */
  getAnchorPosition?: () => boolean;
  getPreset?: () => PopoverPreset;
  /**
   * The host's own frames for a phase, with theme timing; null plays the preset. Read before running
   * animations are cancelled, so it can start from the live look. Not used with the preset `none`.
   */
  getMotionFrames?: (phase: "open" | "close") => Keyframe[] | null;
  getDuration?: () => number;
  getCloseDuration?: () => number;
  getAnimateReposition?: () => boolean;
  getRepositionMs?: () => number;
  getCloseOnEscape?: () => boolean;
  /** When false, Escape closes while open even if focus is outside anchor/popover (hover tooltips). */
  getEscapeRequiresFocus?: () => boolean;
  getRestoreFocusOnClose?: () => boolean;
  getCloseOnOutside?: () => boolean;
  getIgnoreOutsideSelector?: () => string;
  getIgnoreOutsideAttr?: () => string;

  // ---------- Static Fallback Values ----------
  // (For backward compatibility or when values don't change)
  placement?: PopoverPlacement;
  align?: PopoverAlign;
  gap?: number;
  /** Viewport edge inset (px) for flip/clamp math — not the popover element's CSS padding. */
  padding?: number;
  matchAnchorWidth?: boolean;
  maxWidthToViewport?: boolean;
  maxWidthMode?: MaxWidthMode;
  flip?: boolean;
  flipOrder?: PopoverSide[];
  anchorPosition?: boolean;
  preset?: PopoverPreset;
  duration?: number;
  closeDuration?: number;
  animateReposition?: boolean;
  repositionMs?: number;
  closeOnEscape?: boolean;
  escapeRequiresFocus?: boolean;
  restoreFocusOnClose?: boolean;
  closeOnOutside?: boolean;
  ignoreOutsideSelector?: string;
  ignoreOutsideAttr?: string;

  // ---------- Scroll and Focus ----------
  focusOnOpen?: () => void;
  scrollContainer?: ScrollContainerMode | HTMLElement;

  // ---------- Group Behavior ----------
  /** Read when the surface opens (listener bound per open). Prefer over the static `groupEventName`. */
  getGroupEventName?: () => string | undefined;
  /** Read on every group event. Prefer over the static `groupId`. */
  getGroupId?: () => unknown;
  groupEventName?: string;
  groupId?: unknown;

  // ---------- Dialog semantics (opt-in) ----------
  /** Declares the surface a dialog: ARIA on surface + trigger, focus moves in on open and back on close. */
  dialog?: PopoverDialogOptions;

  // ---------- Callbacks ----------
  onOpenChange?: (open: boolean, meta: { reason: CloseReason }) => void;
  onPosition?: (meta: { place: PopoverSide; arrowAlign: ArrowAlign }) => void;

  // ---------- Other Options ----------
  sideAttr?: string;
  respectReducedMotion?: boolean;
}

function setAttr(el: Element, name: string, value: string | null) {
  if (value === null) {
    if (el.hasAttribute(name)) el.removeAttribute(name);
    return;
  }
  if (el.getAttribute(name) !== value) el.setAttribute(name, value);
}

function isPopupTriggerHost(el: HTMLElement): el is PopupTriggerHost {
  return el.localName === "vu-button" && "popupExpanded" in el;
}

/** Removes dialog-trigger ARIA the controller wrote (trigger replaced). */
function clearTriggerAria(el: HTMLElement) {
  if (isPopupTriggerHost(el)) {
    el.popupExpanded = null;
    el.popupType = "";
    return;
  }
  for (const name of ["aria-haspopup", "aria-expanded", "aria-controls"]) setAttr(el, name, null);
}

/**
 * PopoverController with Reactive Getter Bindings
 * - Automatically reads latest values from host component via getter functions
 * - No manual updates needed when host properties change
 * - WAAPI preset animations with side-aware enter/exit
 * - Smooth reposition animation on flip/move
 */
export class PopoverController implements ReactiveController {
  private host: ReactiveControllerHost;
  private _open = false;

  private raf = 0;
  /** Separate handle for the external-`toggle` focus frame so it never clobbers the reveal frame. */
  private focusRaf = 0;
  /** Coalesces scroll / resize repositioning to one `position()` per frame. */
  private viewportRaf = 0;
  /** Group channel bound while open (the getter may change between opens). */
  private boundGroupEvent: string | undefined;
  /** Dialog opt-in: trap active while open, and the trigger carrying our ARIA. */
  private dialogTrap: FocusTrapHandle | null = null;
  private ariaTrigger: HTMLElement | null = null;
  private static _surfaceSeq = 0;
  /** `showPopover()` was called here and its `toggle` event has not arrived yet. */
  private _ownShow = false;
  /** Bumped on every open; a pending close whose animation outlives a reopen skips `hidePopover`. */
  private _openGeneration = 0;
  /** An exit started by `closePopover` is playing; it hides the surface when it ends. */
  private _exiting = false;
  /** Inline `visibility` captured before the open-time hide; restored on reveal or close. */
  private _visibilityBeforeOpen: string | null = null;

  private anchorRO?: ResizeObserver;
  private popoverRO?: ResizeObserver;
  /** Per-frame anchor position check while open (anchor moved without resizing). */
  private anchorTrackRaf = 0;
  private anchorTrackLast: { x: number; y: number } | null = null;

  private boundScrollParents: Array<{ el: EventTarget; fn: EventListener }> = [];
  private visualViewport?: VisualViewport;
  /** When true, global listeners and observers are attached (deferred until first open for perf with many instances). */
  private _listenersAttached = false;

  private lastCloseReason: CloseReason = "toggle";
  private lastFocusedEl: Element | null = null;

  private hasEverOpened = false;
  private _skipNextReposition = false;

  private lastMeta: { place: PopoverSide; arrowAlign: ArrowAlign } = {
    place: "bottom",
    arrowAlign: "center",
  };
  /** Physical align after flip + RTL mirroring (drives the transform-origin corner). */
  private lastAlign: PopoverAlign = "start";
  /** Anchor's aligned point along the cross axis, as % of the surface (clamp-aware origin). */
  private lastAnchorCrossPct: number | undefined;
  /** Viewport bottom-sheet mode (`getAnchorPosition() === false`): motion enters from below. */
  private sheetMode = false;

  /** `:popover-open` is unsupported in some test runtimes (e.g. jsdom). */
  private static _matchesPopoverOpen(pop: HTMLElement): boolean {
    try {
      return pop.matches(":popover-open");
    } catch {
      return false;
    }
  }

  private _phase: "idle" | "opening" | "open" | "closing" = "idle";
  private presetAnim?: Animation;
  /** Finished exit animation, kept so the surface stays hidden until `hidePopover` has run. */
  private heldExitAnim?: Animation;
  private moveAnim?: Animation;
  /** Surface that `closeForTab` made inert until it is hidden or opens again. */
  private skippedByTab?: HTMLElement;

  // Helper to create getters with fallback to static values
  private static createGetter<T>(
    getter: (() => T) | undefined,
    staticValue: T | undefined,
    defaultValue: T,
  ): () => T {
    return getter || (() => staticValue ?? defaultValue);
  }

  private opts: {
    // Required functions
    getAnchor: () => HTMLElement | null;
    getPopover: () => HTMLElement | null;

    // Reactive property getters
    getPlacement: () => PopoverPlacement;
    getAlign: () => PopoverAlign;
    getGap: () => number;
    getPadding: () => number;
    getMatchAnchorWidth: () => boolean;
    getMaxWidthToViewport: () => boolean;
    getMaxWidthMode: () => MaxWidthMode;
    getFlip: () => boolean;
    getFlipOrder: () => PopoverSide[];
    getAnchorPosition: () => boolean;
    getPreset: () => PopoverPreset;
    getMotionFrames?: (phase: "open" | "close") => Keyframe[] | null;
    getDuration: () => number;
    getCloseDuration: () => number;
    getAnimateReposition: () => boolean;
    getRepositionMs: () => number;
    getCloseOnEscape: () => boolean;
    getEscapeRequiresFocus: () => boolean;
    getRestoreFocusOnClose: () => boolean;
    getCloseOnOutside: () => boolean;
    getIgnoreOutsideSelector: () => string;
    getIgnoreOutsideAttr: () => string;

    // Other options
    cssVarLeft: string;
    cssVarTop: string;
    cssVarWidth: string;
    focusOnOpen?: () => void;
    scrollContainer: ScrollContainerMode | HTMLElement;
    getGroupEventName: () => string | undefined;
    getGroupId: () => unknown;
    dialog?: PopoverDialogOptions;
    onOpenChange?: (open: boolean, meta: { reason: CloseReason }) => void;
    onPosition?: (meta: { place: PopoverSide; arrowAlign: ArrowAlign }) => void;
    sideAttr: string;
    respectReducedMotion: boolean;
  };

  constructor(host: ReactiveControllerHost, options: PopoverControllerOptions) {
    this.host = host;
    host.addController(this);

    // Initialize getters with fallback values. The defaults equal the preset base, so an
    // unconfigured host plays exactly `--vu-duration-normal` / `--vu-duration-exit` (scaled per preset).
    const dur = options.duration ?? POPOVER_PRESET_DURATION_BASE.enter;
    const closeDur = options.closeDuration ?? Math.min(POPOVER_PRESET_DURATION_BASE.exit, dur);

    this.opts = {
      // Required functions
      getAnchor: options.getAnchor,
      getPopover: options.getPopover,

      // Reactive property getters
      getPlacement: PopoverController.createGetter(options.getPlacement, options.placement, "auto"),
      getAlign: PopoverController.createGetter(options.getAlign, options.align, "start"),
      getGap: PopoverController.createGetter(options.getGap, options.gap, 6),
      getPadding: PopoverController.createGetter(options.getPadding, options.padding, 8),
      getMatchAnchorWidth: PopoverController.createGetter(
        options.getMatchAnchorWidth,
        options.matchAnchorWidth,
        true,
      ),
      getMaxWidthToViewport: PopoverController.createGetter(
        options.getMaxWidthToViewport,
        options.maxWidthToViewport,
        true,
      ),
      getMaxWidthMode: PopoverController.createGetter(
        options.getMaxWidthMode,
        options.maxWidthMode,
        "cap",
      ),
      getFlip: PopoverController.createGetter(options.getFlip, options.flip, true),
      getFlipOrder: PopoverController.createGetter(options.getFlipOrder, options.flipOrder, []),
      getAnchorPosition: PopoverController.createGetter(
        options.getAnchorPosition,
        options.anchorPosition,
        true,
      ),
      getPreset: PopoverController.createGetter(
        options.getPreset,
        options.preset,
        OVERLAY_PRESET_DEFAULTS.menu,
      ),
      getMotionFrames: options.getMotionFrames,
      getDuration: PopoverController.createGetter(options.getDuration, options.duration, dur),
      getCloseDuration: PopoverController.createGetter(
        options.getCloseDuration,
        options.closeDuration,
        closeDur,
      ),
      getAnimateReposition: PopoverController.createGetter(
        options.getAnimateReposition,
        options.animateReposition,
        true,
      ),
      getRepositionMs: PopoverController.createGetter(
        options.getRepositionMs,
        options.repositionMs,
        160,
      ),
      getCloseOnEscape: PopoverController.createGetter(
        options.getCloseOnEscape,
        options.closeOnEscape,
        true,
      ),
      getEscapeRequiresFocus: PopoverController.createGetter(
        options.getEscapeRequiresFocus,
        options.escapeRequiresFocus,
        true,
      ),
      getCloseOnOutside: PopoverController.createGetter(
        options.getCloseOnOutside,
        options.closeOnOutside,
        false,
      ),

      getIgnoreOutsideSelector: PopoverController.createGetter(
        options.getIgnoreOutsideSelector,
        options.ignoreOutsideSelector,
        "", // none by default
      ),

      getIgnoreOutsideAttr: PopoverController.createGetter(
        options.getIgnoreOutsideAttr,
        options.ignoreOutsideAttr,
        "data-popover-ignore-outside",
      ),
      getRestoreFocusOnClose: PopoverController.createGetter(
        options.getRestoreFocusOnClose,
        options.restoreFocusOnClose,
        true,
      ),

      // Physical viewport coords (getBoundingClientRect); bind with CSS `left`/`top`, not logical insets.
      cssVarLeft: options.cssVarLeft ?? "--vu-pop-left",
      cssVarTop: options.cssVarTop ?? "--vu-pop-top",
      cssVarWidth: options.cssVarWidth ?? "--vu-pop-width",
      focusOnOpen: options.focusOnOpen,
      scrollContainer: options.scrollContainer ?? "auto",
      getGroupEventName: options.getGroupEventName ?? (() => options.groupEventName),
      getGroupId: options.getGroupId ?? (() => options.groupId),
      dialog: options.dialog,
      onOpenChange: options.onOpenChange,
      onPosition: options.onPosition,
      sideAttr: options.sideAttr ?? "data-side",
      respectReducedMotion: options.respectReducedMotion ?? true,
    };
  }

  get open() {
    return this._open;
  }

  get meta() {
    return this.lastMeta;
  }

  /**
   * `transform-origin` the current preset uses for the last computed placement (aligned corner /
   * anchor point after any flip). Hosts running their own WAAPI on the surface can reuse it.
   */
  get transformOrigin(): string {
    const reg = this.presetRegistry();
    const def = reg[this.opts.getPreset()] ?? reg.iosMenu;
    return this.computeOrigin(this.motionSide(), def.defaults.origin);
  }

  /* -------------------------------- Lifecycle -------------------------------- */

  hostConnected() {
    if (typeof window === "undefined") return;
    this.visualViewport = window.visualViewport ?? undefined;
    // Defer global listeners and observers until first open (avoids N×listeners with many instances, e.g. combobox in every flow node).
  }

  hostDisconnected() {
    this.detachGlobalListenersIfAttached();
    if (this.raf) cancelAnimationFrame(this.raf);
    if (this.focusRaf) cancelAnimationFrame(this.focusRaf);
    this.focusRaf = 0;
    this.releaseDialogTrap();
  }

  /** Dialog opt-in: keep surface / trigger ARIA in step with every host render. */
  hostUpdated() {
    this.syncDialogAria();
  }

  /** Attach window/document listeners and observers. Called on first open. */
  private attachGlobalListeners() {
    if (typeof window === "undefined" || this._listenersAttached) return;
    this._listenersAttached = true;
    this.startAnchorTracking();

    if (this.visualViewport) {
      this.visualViewport.addEventListener("resize", this.onViewportMove, { passive: true });
      this.visualViewport.addEventListener("scroll", this.onViewportMove, { passive: true });
    }
    window.addEventListener("resize", this.onViewportMove, { passive: true });
    window.addEventListener("scroll", this.onViewportMove, { passive: true, capture: true });

    this.boundGroupEvent = this.opts.getGroupEventName() || undefined;
    if (this.boundGroupEvent) {
      window.addEventListener(this.boundGroupEvent, this.onGroupOpen as EventListener);
    }
    // Escape goes through the shared dismissible stack, so the topmost overlay (a dialog opened
    // after this popup, or a nested flyout) wins and inner widgets can consume the key first.
    if (this.opts.getCloseOnEscape()) {
      registerDismissible({
        host: this,
        onDismiss: () => void this.closePopover("escape"),
        claims: (e) => this.claimsEscape(e),
      });
    }
    document.addEventListener("pointerdown", this.onDocumentPointerDown, true);

    this.setupObserversAndScrollParents();
  }

  /** Remove window/document listeners and observers. Called on close and on hostDisconnected. */
  private detachGlobalListenersIfAttached() {
    if (!this._listenersAttached) return;
    this._listenersAttached = false;
    this.stopAnchorTracking();

    if (typeof window !== "undefined") {
      window.removeEventListener("resize", this.onViewportMove);
      window.removeEventListener("scroll", this.onViewportMove, true);
      if (this.visualViewport) {
        this.visualViewport.removeEventListener("resize", this.onViewportMove);
        this.visualViewport.removeEventListener("scroll", this.onViewportMove);
      }
      if (this.boundGroupEvent) {
        window.removeEventListener(this.boundGroupEvent, this.onGroupOpen as EventListener);
      }
      if (this.viewportRaf) cancelAnimationFrame(this.viewportRaf);
    }
    this.boundGroupEvent = undefined;
    this.viewportRaf = 0;
    unregisterDismissible(this);
    document.removeEventListener("pointerdown", this.onDocumentPointerDown, true);

    this.teardownScrollParents();
    this.anchorRO?.disconnect();
    this.anchorRO = undefined;
    this.popoverRO?.disconnect();
    this.popoverRO = undefined;
  }

  refreshTargets() {
    if (this._listenersAttached) this.setupObserversAndScrollParents();
    if (this._open) this.position();
  }

  /* -------------------------------- Open/Close -------------------------------- */

  /** Wire to popover element: @toggle=${controller.onToggle} */
  onToggle = (e: Event) => {
    const ownShow = this._ownShow;
    this._ownShow = false;
    if (this.lastCloseReason === "light-dismiss") {
      this.lastCloseReason = "toggle";
      return;
    }
    const pop = this.opts.getPopover();
    const ev = e as any;

    let isOpen: boolean | null = null;
    if (typeof ev?.newState === "string") isOpen = ev.newState === "open";
    if (isOpen === null && pop) isOpen = PopoverController._matchesPopoverOpen(pop);
    if (isOpen === null) return;

    // The echo of our own `showPopover()` can arrive after a quick close: it must not reopen.
    if (isOpen && ownShow) return;

    // `openPopover` / `closePopover` already notified the host; the native `toggle`
    // that follows `showPopover()` / `hidePopover()` is only an echo of that change.
    if (isOpen === this._open) return;

    if (!isOpen) {
      this._open = false;
      this.detachGlobalListenersIfAttached();
      this.releaseDialogTrap();
      this.syncDialogAria();
      this.opts.onOpenChange?.(false, { reason: this.lastCloseReason });
      if (this.opts.getRestoreFocusOnClose()) this.restoreFocus();
      return;
    }

    this._open = true;
    this.attachGlobalListeners();
    this.syncDialogAria();
    this.opts.onOpenChange?.(true, { reason: "toggle" });

    this.position();
    if (this.focusRaf) cancelAnimationFrame(this.focusRaf);
    this.focusRaf = requestAnimationFrame(() => {
      this.focusRaf = 0;
      if (!this._open) return;
      if (pop) this.enterDialogFocus(pop);
      this.opts.focusOnOpen?.();
    });
  };

  toggle() {
    this._open ? this.closePopover("api") : this.openPopover();
  }

  openPopover() {
    if (this.raf) cancelAnimationFrame(this.raf);
    this.raf = 0;
    const pop = this.opts.getPopover();
    if (!pop) return;

    const groupEvent = this.opts.getGroupEventName();
    if (typeof window !== "undefined" && groupEvent) {
      window.dispatchEvent(
        new CustomEvent(groupEvent, {
          detail: { id: this.opts.getGroupId() ?? this.host },
        }),
      );
    }

    this.releaseSkippedByTab();
    this.captureFocusBeforeOpen();
    this.ensurePopoverPositioningBaseline();

    const generation = ++this._openGeneration;
    this._exiting = false;
    this._open = true;
    this.attachGlobalListeners();
    this.syncDialogAria();
    this.opts.onOpenChange?.(true, { reason: "api" });

    // ✅ prevent first-paint flicker at wrong position
    // Keep the first captured value: a reopen before the reveal frame must not record our own "hidden".
    if (this._visibilityBeforeOpen === null) this._visibilityBeforeOpen = pop.style.visibility;
    pop.style.visibility = "hidden";

    // Reopen during a close animation: the element is still showing (hidePopover not yet called).
    if (!PopoverController._matchesPopoverOpen(pop)) {
      this._ownShow = true;
      (pop as any).showPopover?.();
    }
    const wasEverOpen = this.hasEverOpened;
    this.hasEverOpened = true;

    // later: pass this to position or set a field
    this._skipNextReposition = !wasEverOpen;

    // Flush layout before measuring — top/left placement needs untransformed size.
    void pop.offsetWidth;

    // 1) compute and apply css-var position ASAP
    this.position();

    // 2) force style/layout flush so left/top vars take effect before animation
    pop.getBoundingClientRect();

    // 3) now animate + reveal
    const side = this.lastMeta.place;
    this.setSideAttr(side);

    // reveal on next frame so hidden state doesn't get captured mid-animation
    this.raf = requestAnimationFrame(() => {
      this.raf = 0;
      this.restoreVisibility(pop);
      // Dialog opt-in: move focus in as soon as the surface is visible (announced on open).
      this.enterDialogFocus(pop);

      void this.playPreset(pop, side, "open").then(() => {
        // A close or reopen cancels this enter motion, which also settles the promise.
        if (!this._open || generation !== this._openGeneration) return;
        if (!this.focusMovedSinceOpen(pop)) this.opts.focusOnOpen?.();
      });
    });
  }

  /* -------------------------------- Dialog opt-in -------------------------------- */

  private dialogTrigger(): HTMLElement | null {
    const dialog = this.opts.dialog;
    if (!dialog) return null;
    // Fall back to the anchor only when no getter is given; a getter returning null means
    // "no trigger" (e.g. inline mode), so no popup ARIA is written on a non-button anchor.
    return dialog.getTrigger ? dialog.getTrigger() : this.opts.getAnchor();
  }

  /** Writes `role="dialog"` / `aria-modal` / `aria-label` on the surface and popup state on the trigger. */
  private syncDialogAria() {
    const dialog = this.opts.dialog;
    if (!dialog) return;
    const pop = this.opts.getPopover();
    if (pop) {
      setAttr(pop, "role", "dialog");
      setAttr(pop, "aria-modal", dialog.getModal?.() ? "true" : null);
      const label = dialog.getLabel?.()?.trim() ?? "";
      if (label) setAttr(pop, "aria-label", label);
      if (!pop.id) pop.id = `vu-pop-dialog-${++PopoverController._surfaceSeq}`;
    }

    const trigger = this.dialogTrigger();
    if (this.ariaTrigger && this.ariaTrigger !== trigger) clearTriggerAria(this.ariaTrigger);
    this.ariaTrigger = trigger;
    if (!trigger) return;
    if (isPopupTriggerHost(trigger)) {
      // `vu-button`: ARIA belongs on its inner `<button>` (not allowed on the role-less host).
      trigger.popupExpanded = this._open;
      trigger.popupType = "dialog";
      return;
    }
    setAttr(trigger, "aria-haspopup", "dialog");
    setAttr(trigger, "aria-expanded", this._open ? "true" : "false");
    // IDREFs do not cross shadow roots.
    const sameRoot = !!pop && pop.getRootNode() === trigger.getRootNode();
    setAttr(trigger, "aria-controls", sameRoot && pop ? pop.id : null);
  }

  private enterDialogFocus(pop: HTMLElement) {
    const dialog = this.opts.dialog;
    if (!dialog || !this._open) return;
    if (dialog.getMoveFocusOnOpen && !dialog.getMoveFocusOnOpen()) return;
    const initial = dialog.getInitialFocus?.() ?? queryOverlayInitialFocus(pop);
    const target = initial ?? pop;
    if (target === pop && !pop.hasAttribute("tabindex")) pop.setAttribute("tabindex", "-1");
    const trap = dialog.getTrapFocus ? dialog.getTrapFocus() : !!dialog.getModal?.();
    this.releaseDialogTrap();
    if (trap) {
      this.dialogTrap = activateFocusTrap(pop, { initialFocus: target });
      return;
    }
    target.focus({ preventScroll: true });
  }

  private releaseDialogTrap() {
    this.dialogTrap?.deactivate({ restoreFocus: false });
    this.dialogTrap = null;
  }

  /** Undo the open-time `visibility:hidden` (reveal frame, or a close that beat it). */
  private restoreVisibility(pop: HTMLElement) {
    if (this._visibilityBeforeOpen === null) return;
    pop.style.visibility = this._visibilityBeforeOpen || "visible";
    this._visibilityBeforeOpen = null;
  }

  private onDocumentPointerDown = (e: PointerEvent) => {
    if (!this._open) return;
    if (!this.opts.getCloseOnOutside()) return;

    const pop = this.opts.getPopover();
    const anchor = this.opts.getAnchor();
    if (!pop || !anchor) return;

    // ignore non-primary clicks
    if (typeof e.button === "number" && e.button !== 0) return;

    const path = (e.composedPath?.() ?? []) as EventTarget[];

    // If click is on anchor or inside popover => not outside
    const insidePopover = path.includes(pop);
    const insideAnchor = path.includes(anchor);
    if (insidePopover || insideAnchor) return;

    // Ignore scrollbar clicks (rare but real)
    const x = e.clientX,
      y = e.clientY;
    if (x >= window.innerWidth || y >= window.innerHeight) return;

    // Ignore zones: attr + selector
    const ignoreAttr = this.opts.getIgnoreOutsideAttr();
    const ignoreSel = (this.opts.getIgnoreOutsideSelector() || "").trim();

    for (const node of path) {
      if (!(node instanceof HTMLElement)) continue;

      // attr ignore
      if (ignoreAttr && node.hasAttribute(ignoreAttr)) return;

      // selector ignore
      if (ignoreSel) {
        // If any node in the path matches OR is inside an element that matches
        if (node.matches(ignoreSel)) return;
        if (node.closest(ignoreSel)) return;
      }
    }

    // ✅ real outside click
    this.closePopover("light-dismiss");
  };

  /**
   * Closes on Tab, which then goes on from the opener. Move the focus there first. The surface stays
   * on screen for its exit motion, and one that scrolls is a Tab stop itself: the browser would put
   * the focus there and lose it a moment later. So Tab cannot reach the surface until it is gone.
   */
  closeForTab(): void {
    const pop = this.opts.getPopover();
    if (pop && (this._open || this._exiting) && !pop.inert) {
      pop.inert = true;
      this.skippedByTab = pop;
    }
    void this.closePopover("api");
  }

  private releaseSkippedByTab(): void {
    if (this.skippedByTab) this.skippedByTab.inert = false;
    this.skippedByTab = undefined;
  }

  async closePopover(reason: CloseReason = "api") {
    const pop = this.opts.getPopover();
    if (!pop) {
      // The surface was removed from the DOM (the UA hides it without a `toggle` event):
      // drop the stale open state so the next `openPopover` is not skipped.
      this.resetClosedState();
      return;
    }

    if (!this._open) {
      // Hosts echo our own `onOpenChange(false)` back as a close: let the running exit finish.
      if (this._exiting) return;
      this.lastCloseReason = reason;
      (pop as any).hidePopover?.();
      return;
    }

    this.lastCloseReason = reason;
    this._open = false;
    this._exiting = true;
    const generation = this._openGeneration;
    this.releaseDialogTrap();
    // Move focus out before onOpenChange so hosts can paint aria-hidden/inert safely.
    this.ensurePopoverNotFocused();
    this.detachGlobalListenersIfAttached();
    this.syncDialogAria();
    this.opts.onOpenChange?.(false, { reason });

    const side = this.lastMeta.place;
    this.setSideAttr(side);
    if (this.raf) cancelAnimationFrame(this.raf);
    this.raf = 0;
    if (this.focusRaf) cancelAnimationFrame(this.focusRaf);
    this.focusRaf = 0;
    this.restoreVisibility(pop);
    this.moveAnim?.cancel();
    try {
      await this.playPreset(pop, side, "close");
    } finally {
      if (generation === this._openGeneration) this._exiting = false;
    }

    // Reopened while the exit animation ran: keep the surface showing.
    if (this._open || generation !== this._openGeneration) return;
    (pop as any).hidePopover?.();
    this.releaseHeldExit();
    this.releaseSkippedByTab();
  }

  /** Drop a finished exit's fill; left in place it would show through once the next open settles. */
  private releaseHeldExit() {
    this.heldExitAnim?.cancel();
    this.heldExitAnim = undefined;
  }

  /** Silently forget open state when the popover element is gone (no host callback). */
  private resetClosedState() {
    this.releaseSkippedByTab();
    if (this.raf) cancelAnimationFrame(this.raf);
    this.raf = 0;
    if (this.focusRaf) cancelAnimationFrame(this.focusRaf);
    this.focusRaf = 0;
    this._visibilityBeforeOpen = null;
    this._exiting = false;
    if (!this._open) return;
    this._open = false;
    this._phase = "idle";
    this.moveAnim?.cancel();
    this.presetAnim?.cancel();
    this.releaseDialogTrap();
    this.detachGlobalListenersIfAttached();
    this.syncDialogAria();
  }

  /* -------------------------------- Positioning -------------------------------- */

  private normalizeFlipOrder(order?: PopoverSide[]) {
    const valid = new Set<PopoverSide>(["top", "bottom", "left", "right"]);
    const out: PopoverSide[] = [];
    if (order) {
      for (const s of order) {
        if (valid.has(s) && !out.includes(s)) out.push(s);
      }
    }
    return out;
  }

  private defaultOrderFromPlacement(p: PopoverPlacement): PopoverSide[] {
    switch (p) {
      case "top":
        return ["top", "bottom"];
      case "bottom":
        return ["bottom", "top"];
      case "left":
        return ["left", "right"];
      case "right":
        return ["right", "left"];
      default:
        return ["bottom", "top"];
    }
  }

  /**
   * Computes and applies the surface position. `viewportDriven` (scroll, resize, an anchor or
   * surface that changed by itself) animates only a side flip: tracking must not trail the anchor.
   */
  position(viewportDriven = false) {
    if (typeof window === "undefined") return;

    const anchor = this.opts.getAnchor();
    const pop = this.opts.getPopover();
    if (!anchor || !pop) return;

    this.ensurePopoverPositioningBaseline();

    const before =
      this._open && PopoverController._matchesPopoverOpen(pop) ? pop.getBoundingClientRect() : null;

    const hostEl = this.host as unknown as HTMLElement;
    const pad = this.opts.getPadding();

    if (!this.opts.getAnchorPosition()) {
      const vv = window.visualViewport ?? null;
      const vw = vv?.width ?? window.innerWidth;
      const vh = vv?.height ?? window.innerHeight;
      const offsetY = vv?.offsetTop ?? 0;
      const popH = pop.offsetHeight || pop.scrollHeight || 320;

      hostEl.style.setProperty(this.opts.cssVarWidth, `${vw}px`);
      hostEl.style.setProperty(this.opts.cssVarLeft, "0px");
      hostEl.style.setProperty(
        this.opts.cssVarTop,
        `${Math.max(pad, vh - popH - pad) + offsetY}px`,
      );
      this.lastMeta = { place: "bottom", arrowAlign: "center" };
      this.sheetMode = true;
      this.lastAlign = "center";
      this.lastAnchorCrossPct = undefined;
      this.setSideAttr("bottom");
      this.opts.onPosition?.(this.lastMeta);
      this._skipNextReposition = false;
      return;
    }
    this.sheetMode = false;

    const gap = this.opts.getGap();

    const a = anchor.getBoundingClientRect();

    const vv = window.visualViewport ?? null;
    const vw = vv?.width ?? window.innerWidth;
    const vh = vv?.height ?? window.innerHeight;

    const offsetX = vv?.offsetLeft ?? 0;
    const offsetY = vv?.offsetTop ?? 0;

    if (this.opts.getMaxWidthToViewport()) {
      const maxW = Math.max(0, vw - pad * 2);
      pop.style.maxWidth = `${maxW}px`;
      pop.style.boxSizing = "border-box";
    }

    const popW = pop.offsetWidth || pop.scrollWidth || 220;
    const popH = pop.offsetHeight || pop.scrollHeight || 50;

    const space = {
      top: a.top - gap - offsetY,
      bottom: vh - (a.bottom - offsetY) - gap,
      left: a.left - gap - offsetX,
      right: vw - (a.right - offsetX) - gap,
    };

    const fits = (side: PopoverSide) => {
      if (side === "top") return space.top >= popH;
      if (side === "bottom") return space.bottom >= popH;
      if (side === "left") return space.left >= popW;
      return space.right >= popW;
    };

    // ✅ Get current values via getters
    const requested = this.opts.getPlacement();
    const flipEnabled = this.opts.getFlip();

    const baseOrder = this.opts.getFlipOrder()?.length
      ? this.normalizeFlipOrder(this.opts.getFlipOrder())
      : this.normalizeFlipOrder(this.defaultOrderFromPlacement(requested));

    let place: PopoverSide;

    if (requested === "auto") {
      const firstFit = baseOrder.find(fits);
      place =
        firstFit ?? baseOrder.map((s) => [s, space[s]] as const).sort((x, y) => y[1] - x[1])[0][0];
    } else if (!flipEnabled) {
      place = requested as PopoverSide;
    } else {
      const req = requested as PopoverSide;
      const prioritized = baseOrder.includes(req)
        ? [req, ...baseOrder.filter((s) => s !== req)]
        : [req, ...baseOrder];

      const firstFit = prioritized.find(fits);
      place =
        firstFit ??
        prioritized.map((s) => [s, space[s]] as const).sort((x, y) => y[1] - x[1])[0][0];
    }

    let top: number;
    let left: number;
    let arrowAlign: ArrowAlign = "center";

    const isRTL = getComputedStyle(anchor).direction === "rtl";
    let align = this.opts.getAlign();
    if (isRTL && (place === "top" || place === "bottom")) {
      if (align === "start") align = "end";
      else if (align === "end") align = "start";
    }

    const ax1 = a.left - offsetX;
    const ax2 = a.right - offsetX;
    const ay1 = a.top - offsetY;
    const ay2 = a.bottom - offsetY;
    const aw = a.width;
    const ah = a.height;

    if (place === "top" || place === "bottom") {
      if (align === "start") left = ax1;
      else if (align === "end") left = ax2 - popW;
      else left = ax1 + aw / 2 - popW / 2;

      top = place === "top" ? ay1 - popH - gap : ay2 + gap;

      const clampedLeft = Math.max(pad, Math.min(vw - popW - pad, left));
      if (clampedLeft !== left) arrowAlign = clampedLeft <= pad + 0.5 ? "start" : "end";
      left = clampedLeft;

      top = Math.max(pad, Math.min(vh - popH - pad, top));
    } else {
      left = place === "left" ? ax1 - popW - gap : ax2 + gap;
      if (align === "start") top = ay1;
      else if (align === "end") top = ay2 - popH;
      else top = ay1 + ah / 2 - popH / 2;

      const clampedTop = Math.max(pad, Math.min(vh - popH - pad, top));
      if (clampedTop !== top) arrowAlign = clampedTop <= pad + 0.5 ? "start" : "end";
      top = clampedTop;

      left = Math.max(pad, Math.min(vw - popW - pad, left));
    }

    // Origin inputs from the final side + physical align (after flip, RTL and clamping).
    this.lastAlign = align;
    if (place === "top" || place === "bottom") {
      const point = align === "start" ? ax1 : align === "end" ? ax2 : ax1 + aw / 2;
      this.lastAnchorCrossPct = popW > 0 ? ((point - left) / popW) * 100 : undefined;
    } else {
      const point = align === "start" ? ay1 : align === "end" ? ay2 : ay1 + ah / 2;
      this.lastAnchorCrossPct = popH > 0 ? ((point - top) / popH) * 100 : undefined;
    }

    left += offsetX;
    top += offsetY;

    if (this.opts.getMatchAnchorWidth()) {
      const maxW = Math.max(0, vw - pad * 2);
      const width = Math.min(a.width, maxW);
      hostEl.style.setProperty(this.opts.cssVarWidth, `${width}px`);
    } else {
      hostEl.style.removeProperty(this.opts.cssVarWidth);
    }

    hostEl.style.setProperty(this.opts.cssVarLeft, `${left}px`);
    hostEl.style.setProperty(this.opts.cssVarTop, `${top}px`);

    const prevPlace = this.lastMeta.place;
    this.lastMeta = { place, arrowAlign };
    this.setSideAttr(place);
    this.opts.onPosition?.(this.lastMeta);

    const canReposition =
      this._open &&
      this.opts.getAnimateReposition() &&
      before &&
      !this._skipNextReposition &&
      this._phase === "open" &&
      !this.presetAnim && // extra safety
      (!viewportDriven || place !== prevPlace);

    if (canReposition) {
      // Same frame, so the surface never paints at its new place before the slide starts.
      this.moveAnim?.cancel();
      this.animateMove(pop, before, pop.getBoundingClientRect());
    }

    this._skipNextReposition = false;
  }

  /* -------------------------------- WAAPI Presets -------------------------------- */

  private shouldSkipMotion(): boolean {
    if (!this.opts.respectReducedMotion) return false;
    return prefersReducedMotion();
  }

  private presetRegistry(): Record<PopoverPreset, PresetDef> {
    return POPOVER_PRESET_REGISTRY;
  }

  private motionScope(fallback: HTMLElement): Element | null {
    return this.host instanceof Element ? this.host : fallback;
  }

  /**
   * Side the surface moves along: the placed side, except a viewport bottom sheet, which sits on
   * top of the screen's bottom edge and so enters from below (motion side `top`).
   */
  private motionSide(side: PopoverSide = this.lastMeta.place): PopoverSide {
    return this.sheetMode ? "top" : side;
  }

  /** transform-origin from the final side and physical align (after flip / RTL / clamping). */
  private computeOrigin(side: PopoverSide, mode: PopoverPresetConfig["origin"]) {
    return computePopoverOrigin({
      side,
      align: this.sheetMode ? "center" : this.lastAlign,
      mode,
      anchorCrossPct: this.sheetMode ? undefined : this.lastAnchorCrossPct,
    });
  }

  private getPresetKeyframes(
    preset: PopoverPreset,
    side: PopoverSide,
    phase: "open" | "close",
    overrides?: PopoverPresetConfig,
  ) {
    const reg = this.presetRegistry();
    const def = reg[preset] ?? reg.iosMenu;
    const scope = this.host instanceof Element ? this.host : null;

    const cfg = {
      ...this.getBaseDefaults(scope),
      ...def.defaults,
      ...(overrides ?? {}),
    } as Required<PopoverPresetConfig>;

    const origin = this.computeOrigin(side, cfg.origin);
    const themeRole = phase === "open" ? def.themeEasing?.open : def.themeEasing?.close;

    return {
      keyframes: def.getKeyframes({ side, phase, cfg, origin }),
      cfg,
      origin,
      themeRole,
    };
  }

  // Add this helper method for base defaults:
  private getBaseDefaults(scope: Element | null): Required<PopoverPresetConfig> {
    return {
      enterPx: 12,
      exitPx: 8,
      enterScale: 0.98,
      exitScale: 0.99,
      blurInPx: 6,
      blurOutPx: 3,
      perspectivePx: 900,
      rotateDeg: 10,
      tiltDeg: 8,
      origin: "auto",
      easingOpen: readMotionEasing(scope, "enter"),
      easingClose: readMotionEasing(scope, "exit"),
      enterDuration: POPOVER_PRESET_DURATION_BASE.enter,
      exitDuration: POPOVER_PRESET_DURATION_BASE.exit,
    };
  }

  private async playPreset(pop: HTMLElement, side: PopoverSide, phase: "open" | "close") {
    pop.style.transition = "none";
    this.releaseHeldExit();
    this.checkForConflictingCSS(pop);
    if (this.shouldSkipMotion()) return;

    // ✅ Get current preset via getter
    const preset = this.opts.getPreset();
    if (preset === "none") return;

    const ownFrames = this.opts.getMotionFrames?.(phase) ?? null;

    // cancel transform-related animations
    this.moveAnim?.cancel();
    this.presetAnim?.cancel();

    this._phase = phase === "open" ? "opening" : "closing";

    // Get keyframes and config for the current preset
    const { keyframes, cfg, origin, themeRole } = this.getPresetKeyframes(
      preset,
      this.motionSide(side),
      phase,
    );
    const scope = this.motionScope(pop);

    const userMs = phase === "open" ? this.opts.getDuration() : this.opts.getCloseDuration();
    const baseMs =
      phase === "open" ? POPOVER_PRESET_DURATION_BASE.enter : POPOVER_PRESET_DURATION_BASE.exit;
    const presetMs = ownFrames ? baseMs : phase === "open" ? cfg.enterDuration : cfg.exitDuration;
    const scaledPresetMs = Math.round(presetMs * (userMs / baseMs));

    const duration = resolvePopoverDurationMs(scope, phase, scaledPresetMs);

    /* ---------------- 3D SAFETY LOGIC ---------------- */
    const is3d = this.is3dPreset(preset);
    if (is3d) {
      pop.style.transformStyle = "preserve-3d";
      pop.style.backfaceVisibility = "hidden";
      // DON'T set perspective here - it's already in the transform
    } else {
      pop.style.transformStyle = "";
      pop.style.backfaceVisibility = "";
    }
    /* -------------------------------------------------- */

    pop.style.transformOrigin = origin;
    pop.style.willChange = "opacity, transform, filter";

    const presetEasing = phase === "open" ? cfg.easingOpen : cfg.easingClose;
    const easing = resolvePopoverEasing(
      scope,
      phase,
      preset,
      presetEasing,
      ownFrames ? (phase === "open" ? "enter" : "exit") : themeRole,
    );

    const anim = pop.animate(ownFrames ?? (keyframes as any), {
      duration,
      easing,
      fill: "both",
    });

    this.presetAnim = anim;

    try {
      await anim.finished;
      /* A filling opacity / filter animation makes the surface a backdrop root, which stops a
         nested backdrop-filter from seeing the page. Enter frames end at rest, so drop the fill. */
      if (phase === "open") anim.cancel();
      else this.heldExitAnim = anim;
    } catch {
      // cancelled is fine
    } finally {
      if (this.presetAnim === anim) this.presetAnim = undefined;
      pop.style.transition = "";
      if (is3d) {
        pop.style.transformStyle = "";
        pop.style.backfaceVisibility = "";
      }
      if (phase === "close") {
        pop.style.opacity = "";
        pop.style.transform = "";
        pop.style.filter = "";
      }
      pop.style.willChange = "";

      this._phase = phase === "open" ? "open" : "idle";
    }
  }

  private checkForConflictingCSS(pop: HTMLElement) {
    const source = this.host instanceof Element ? this.host : pop;
    devWarnWaapiCssConflict(source, pop, ["transform", "opacity", "margin", "padding"]);
  }

  /* -------------------------------- Move Animation (Flip Smooth) -------------------------------- */

  private animateMove(pop: HTMLElement, from: DOMRect, to: DOMRect) {
    if (this._phase !== "open") return; // ✅ hard gate

    const dx = from.left - to.left;
    const dy = from.top - to.top;
    if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5) return;

    const scope = this.motionScope(pop);
    const duration = motionDurationMs(this.opts.getRepositionMs());

    const anim = pop.animate(
      [{ transform: `translate3d(${dx}px, ${dy}px, 0)` }, { transform: "translate3d(0, 0, 0)" }],
      {
        duration,
        easing: readMotionEasing(scope, "interactive"),
      },
    );

    this.moveAnim = anim;
    const settle = () => {
      if (this.moveAnim === anim) this.moveAnim = undefined;
    };
    // `finished` rejects when the slide is cancelled.
    anim.finished.then(settle, settle);
  }

  private is3dPreset(preset: PopoverPreset) {
    return (
      preset === "flip3d" ||
      preset === "card3d" ||
      preset === "tilt3d" ||
      preset === "depth3d" ||
      preset === "rotate3d"
    );
  }

  private setSideAttr(side: PopoverSide) {
    const pop = this.opts.getPopover();
    if (!pop) return;
    pop.setAttribute(this.opts.sideAttr, side);
  }

  /* -------------------------------- Anchor tracking -------------------------------- */

  /**
   * Follow an anchor that moves without resizing (layout shift above it, a `dir` flip, an
   * animated parent). Scroll and resize already reposition; this catches everything else with one
   * cheap rect read per frame while open — the same approach as Floating UI's autoUpdate.
   */
  private startAnchorTracking() {
    if (typeof requestAnimationFrame === "undefined") return;
    this.stopAnchorTracking();
    const tick = () => {
      if (!this._open || !this._listenersAttached) {
        this.anchorTrackRaf = 0;
        this.anchorTrackLast = null;
        return;
      }
      const anchor = this.opts.getAnchor();
      if (anchor) {
        const r = anchor.getBoundingClientRect();
        const last = this.anchorTrackLast;
        if (
          last &&
          !this.presetAnim &&
          (Math.abs(r.left - last.x) > 0.5 || Math.abs(r.top - last.y) > 0.5)
        ) {
          this.position(true);
        }
        this.anchorTrackLast = { x: r.left, y: r.top };
      }
      this.anchorTrackRaf = requestAnimationFrame(tick);
    };
    this.anchorTrackRaf = requestAnimationFrame(tick);
  }

  private stopAnchorTracking() {
    if (this.anchorTrackRaf && typeof cancelAnimationFrame !== "undefined") {
      cancelAnimationFrame(this.anchorTrackRaf);
    }
    this.anchorTrackRaf = 0;
    this.anchorTrackLast = null;
  }

  /* -------------------------------- Observers & Scroll Parents -------------------------------- */

  private setupObserversAndScrollParents() {
    if (typeof window === "undefined") return;

    const anchor = this.opts.getAnchor();
    const pop = this.opts.getPopover();

    if (anchor && "ResizeObserver" in window) {
      this.anchorRO?.disconnect();
      this.anchorRO = new ResizeObserver(() => {
        if (this._open) this.position(true);
      });
      this.anchorRO.observe(anchor);
    }

    if (pop && "ResizeObserver" in window) {
      this.popoverRO?.disconnect();
      this.popoverRO = new ResizeObserver(() => {
        if (!this._open || this.presetAnim) return;
        this.position(true);
      });
      this.popoverRO.observe(pop);
    }

    this.teardownScrollParents();

    const mode = this.opts.scrollContainer;
    if (mode === "window") return;

    if (mode instanceof HTMLElement) {
      this.bindScroll(mode);
      return;
    }

    if (anchor) {
      for (const p of this.getScrollParents(anchor)) this.bindScroll(p);
    }
  }

  private bindScroll(el: HTMLElement) {
    const fn = this.onViewportMove as EventListener;
    el.addEventListener("scroll", fn, { passive: true });
    this.boundScrollParents.push({ el, fn });
  }

  private teardownScrollParents() {
    for (const { el, fn } of this.boundScrollParents) {
      (el as any).removeEventListener?.("scroll", fn);
    }
    this.boundScrollParents = [];
  }

  private getScrollParents(node: HTMLElement): HTMLElement[] {
    const parents: HTMLElement[] = [];
    // Walk the composed tree (slot assignment + shadow hosts): `scroll` is not composed, so
    // scrollers inside shadow roots (e.g. a vu-dialog body) never reach the window listener.
    const composedParent = (n: Element): HTMLElement | null => {
      const next: Node | null = n.assignedSlot ?? n.parentNode;
      if (next instanceof ShadowRoot) return next.host as HTMLElement;
      return next instanceof Element ? (next as HTMLElement) : null;
    };
    let el: HTMLElement | null = composedParent(node);

    while (el && el !== document.body) {
      const style = getComputedStyle(el);
      const overflowY = style.overflowY;
      const overflowX = style.overflowX;

      const canScrollY =
        (overflowY === "auto" || overflowY === "scroll" || overflowY === "overlay") &&
        el.scrollHeight > el.clientHeight;

      const canScrollX =
        (overflowX === "auto" || overflowX === "scroll" || overflowX === "overlay") &&
        el.scrollWidth > el.clientWidth;

      if (canScrollY || canScrollX) parents.push(el);
      el = composedParent(el);
    }

    return parents;
  }

  /* -------------------------------- Close / Focus / Group -------------------------------- */

  /**
   * Scroll / resize: one `position()` per frame. A scroll inside a bound scroll parent reaches both
   * its element listener and the window capture listener; the frame coalesces them. Scroll events
   * run before animation-frame callbacks in the same frame, so tracking does not lag.
   */
  private onViewportMove = () => {
    if (!this._open || this.viewportRaf) return;
    this.viewportRaf = requestAnimationFrame(() => {
      this.viewportRaf = 0;
      if (this._open) this.position(true);
    });
  };

  /** Dismissible-stack claim: does this open surface want this Escape? */
  private claimsEscape(e: KeyboardEvent): boolean {
    if (!this._open) return false;
    // ✅ Check if escape closing is enabled via getter
    if (!this.opts.getCloseOnEscape()) return false;
    if (!this.opts.getEscapeRequiresFocus()) return true;

    const pop = this.opts.getPopover();
    const anchor = this.opts.getAnchor();
    // `document.activeElement` is retargeted to the outermost shadow host, and slotted rows are
    // not `contains()`-descendants of the shadow popover: use the composed event path + deep focus.
    const path = (e.composedPath?.() ?? []) as EventTarget[];
    const active = getDeepActiveElement();

    const withinPopover = !!pop && (path.includes(pop) || isComposedWithin(pop, active));
    const onAnchor = !!anchor && (path.includes(anchor) || isComposedWithin(anchor, active));
    return withinPopover || onAnchor;
  }

  private onGroupOpen = (e: CustomEvent) => {
    const other = e.detail?.id;
    const mine = this.opts.getGroupId() ?? this.host;

    if (other !== mine && this._open) {
      this.closePopover("group");
    }
  };

  private captureFocusBeforeOpen() {
    this.lastFocusedEl = getDeepActiveElement();
  }

  /**
   * True when the user went on to another control while the surface animated in (Enter, then Tab).
   * Focus that never was on the anchor is no sign of that: Safari does not focus a clicked button.
   */
  private focusMovedSinceOpen(pop: HTMLElement): boolean {
    const active = getDeepActiveElement();
    if (!active || active === document.body || active === this.lastFocusedEl) return false;
    const anchor = this.opts.getAnchor();
    return !isComposedWithin(pop, active) && !(anchor && isComposedWithin(anchor, active));
  }

  private restoreFocus() {
    // ✅ Check if focus restoration is enabled via getter
    if (!this.opts.getRestoreFocusOnClose()) return;

    // Dialog opt-in returns focus to its trigger (which may differ from the positioning anchor).
    const anchor = this.dialogTrigger() ?? this.opts.getAnchor();
    if (!anchor) return;

    // Deep focus + composed containment: slotted rows and shadow-internal controls count as inside.
    const active = getDeepActiveElement();

    const last = this.lastFocusedEl as HTMLElement | null;
    const pop = this.opts.getPopover();

    const lastWasInsidePopover = !!(pop && isComposedWithin(pop, last));
    const lastWasInsideHost = isComposedWithin(anchor, last);
    const activeInsidePopover = !!(pop && isComposedWithin(pop, active));

    if (activeInsidePopover || lastWasInsidePopover || lastWasInsideHost) {
      anchor.focus?.();
      // Non-focusable anchor wrapper: fall back to the control inside it that had focus before open.
      if (
        lastWasInsideHost &&
        last &&
        last.isConnected &&
        !isComposedWithin(anchor, getDeepActiveElement())
      ) {
        last.focus?.();
      }
    }
  }

  /** Blur / restore so closing hosts never paint `aria-hidden` over a focused descendant. */
  private ensurePopoverNotFocused() {
    const pop = this.opts.getPopover();
    if (!pop) return;
    if (this.opts.getRestoreFocusOnClose()) this.restoreFocus();
    releaseFocusWithin(pop, this.opts.getAnchor());
  }

  /* -------------------------------- CSS Guard -------------------------------- */

  /** UA popovers may ship default margin; never touch padding — panels own inset via CSS. */
  private ensurePopoverPositioningBaseline() {
    const pop = this.opts.getPopover();
    if (!pop) return;
    pop.style.margin = "0";
    pop.style.removeProperty("padding");
    pop.style.transition = "none";
  }

  /* -------------------------------- Utility Methods -------------------------------- */

  /**
   * Utility method to manually update a specific option
   * (Useful for edge cases where you need direct control)
   */
  updateOption<T extends keyof typeof this.opts>(key: T, value: (typeof this.opts)[T]) {
    if (typeof value === "function") {
      // For getters, replace the function
      (this.opts as any)[key] = value;
    } else {
      // For other values, wrap in a getter
      (this.opts as any)[key] = () => value;
    }

    if (this._open && key.startsWith("get")) {
      // Reposition if open and a positioning property changed
      this.position();
    }
  }
}
