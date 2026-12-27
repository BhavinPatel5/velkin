import { localized } from "@lit/localize";
import { html, LitElement, nothing, type PropertyValues } from "lit";
import { customElement, property, query } from "lit/decorators.js";
import { msg } from "../internals/utils/localize.js";
import { when } from "lit/directives/when.js";
import { ifDefined } from "lit/directives/if-defined.js";
import {
  isTopDismissible,
  registerDismissible,
  unregisterDismissible,
} from "../internals/utils/dismissible-stack.js";
import { activateFocusTrap, type FocusTrapHandle } from "../internals/utils/focus-trap.js";
import { lockDialogScroll, unlockDialogScroll } from "../internals/utils/dialog-scroll-lock.js";
import { getDeepActiveElement, returnFocusFrom } from "../internals/utils/focus.js";
import { enterModalLayer, leaveModalLayer, topModalLayer } from "../internals/utils/modal-layer.js";
import { devWarnMissingAccessibleName } from "../internals/utils/dev-warn.js";
import { AnimationController } from "../internals/controllers/animation-controller.js";
import { ScrollFocusController } from "../internals/controllers/scroll-focus-controller.js";
import { growFrames } from "../internals/utils/grow-from.js";
import {
  readExitDurationMs,
  readMotionDurationMs,
  readMotionEasing,
} from "../internals/utils/motion.js";
import { fadeScrimIn, fadeScrimOut, resetScrim } from "../internals/utils/scrim.js";
import { hasLightChildrenInSlot } from "../internals/utils/slot.js";
import { defaultTruePresenceConverter } from "../internals/utils/boolean-attribute.js";
import { ICONS } from "../internals/icon.js";
import { VuIcon } from "../icon/icon.js";
import { VuDivider } from "../divider/divider.js";
import { dialogStyles } from "./dialog.style.js";
import type { VuDialogCloseDetail, VuDialogCloseReason, VuDialogSize } from "./dialog.types.js";
import { withComponentPresets } from "../internals/controllers/preset-controller.js";
import { SlotPresenceController } from "../internals/controllers/slot-presence.js";
import { ignoreNestedOpenEvents } from "../internals/utils/nested-open-events.js";

export type { VuDialogCloseDetail, VuDialogCloseReason, VuDialogSize } from "./dialog.types.js";

/** Safari does not focus a clicked button: a press this recent (ms) counts as the opener. */
const PRESS_MEMORY_MS = 1000;
const PRESSABLE = 'button, a[href], [role="button"], summary';

/** Where focus goes after a dialog closes when a lower one, closed before it, had to return it. */
const focusAfterLayer = new WeakMap<HTMLDialogElement, HTMLElement>();

/**
 * @element vu-dialog
 *
 * @summary A dialog component with region slots, focus trap, and backdrop.
 *
 * @status stable
 * @since 0.1.0
 *
 * @documentation https://velkinui.com/docs/components/dialog
 * @dependency vu-icon
 *
 * @uiVModel open vu-close sync=constant:false cancelable=true
 *
 * @slot header - Title or toolbar row at the top.
 * @slot body - Main content region.
 * @slot footer - Action buttons at the bottom.
 *
 * @property {boolean} open - Whether the dialog is visible. Default: `false`.
 * @property {boolean} closable - Shows a dismiss control in the corner. Default: `false`.
 * @property {string} closeLabel - Accessible name for the dismiss control; empty uses locale catalog. Default: `""`.
 * @property {string} ariaLabel - Accessible name when the header slot is empty. Default: `""`.
 * @property {VuDialogSize} size - Padding scale for header, body, and footer (`sm`/`md`/`lg`). Default: `"md"`.
 * @property {boolean} divider - Hairlines between shown regions. Default: `false`.
 * @property {boolean} alert - alert layout: narrow panel, centred copy, `role="alertdialog"`, and footer actions laid out as equal-width cells (side by side for one or two, stacked from three). Default: `false`.
 * @property {boolean} growFromTrigger - Grows out of the control that opened it (the one with focus, or just pressed) and shrinks back into it; plays the usual motion when that control is not on screen. Default: `false`.
 * @property {boolean} persistent - Blocks backdrop and Escape close. Default: `false`.
 * @property {boolean} closeOnEscape - Escape emits `vu-close` when topmost. Default: `true`.
 *
 * @method show - Sets `open` to true.
 * @method hide - Sets `open` to false.
 * @method toggle - Toggles `open`.
 * @method focus - Focuses the dialog element.
 *
 * @fires {CustomEvent<VuDialogCloseDetail>} vu-close - Cancelable close intent; parent sets `open` false when not prevented.
 * @fires {CustomEvent<void>} vu-open - When the dialog begins opening.
 * @fires {CustomEvent<void>} vu-afteropen - After the open animation finishes.
 * @fires {CustomEvent<void>} vu-afterclose - After the close animation finishes.
 *
 * @csspart dialog - Native `<dialog>` surface.
 * @csspart close-button - Dismiss control when `closable`.
 * @csspart header - Header slot wrapper.
 * @csspart header-divider - Hairline below the header when `divider` is set.
 * @csspart body - Body slot wrapper.
 * @csspart footer-divider - Hairline above the footer when `divider` is set.
 * @csspart footer - Footer slot wrapper.
 *
 * @cssproperty --dialog-surface-bg - Panel background (overlay material, `var(--vu-color-overlay)`).
 * @cssproperty --dialog-fill - Panel fill mix; `var(--vu-surface-fill)`: opaque unless the app opts into `[data-glass]`.
 * @cssproperty --dialog-surface-fg - Panel foreground.
 * @cssproperty --dialog-header-pad - Header region padding.
 * @cssproperty --dialog-body-pad - Body region padding.
 * @cssproperty --dialog-footer-pad - Footer region padding.
 * @cssproperty --dialog-radius - Panel corner radius. Default: `var(--vu-radius-overlay)`.
 * @cssproperty --dialog-max-width - Max inline size of the panel (default `32rem`, and never wider than the screen; set it on the `vu-dialog` element).
 * @cssproperty --dialog-max-height - Max block size of the panel (default: the viewport height minus a margin; set it on the `vu-dialog` element).
 * @cssproperty --dialog-backdrop-color - Backdrop fill (`var(--vu-color-backdrop)`); use `transparent` to undim.
 * @cssproperty --dialog-close-size - Dismiss control hit box (defaults to dense overlay size).
 * @cssproperty --dialog-close-icon-size - Dismiss glyph scale inside the hit box.
 */
@customElement("vu-dialog")
@localized()
@withComponentPresets
export class VuDialog extends LitElement {
  /* Marks filled slots on the host so empty regions hide in every engine. */
  private readonly slotPresence = new SlotPresenceController(this);
  static override styles = dialogStyles;

  static dependencies: Record<string, CustomElementConstructor> = {
    "vu-icon": VuIcon,
    "vu-divider": VuDivider,
  };

  private static _idCounter = 0;
  private readonly _idBase = VuDialog._idCounter++;
  private readonly _headerId = `vu-dlg-h-${this._idBase}`;
  private readonly _bodyId = `vu-dlg-b-${this._idBase}`;

  /** Whether the dialog is visible. */
  @property({ type: Boolean, reflect: true })
  open = false;

  /** Shows the dismiss control. */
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

  /** Padding scale for header, body, and footer. */
  @property({ type: String, reflect: true })
  size: VuDialogSize = "md";

  /** Hairlines between shown regions. */
  @property({ type: Boolean, reflect: true })
  divider = false;

  /** alert layout (narrow, centred, equal-width actions; stacked from three). */
  @property({ type: Boolean, reflect: true })
  alert = false;

  /** Grows out of the control that opened it and shrinks back into it. */
  @property({ type: Boolean })
  growFromTrigger = false;

  /** Blocks backdrop and Escape close. */
  @property({ type: Boolean, reflect: true })
  persistent = false;

  /** Escape emits `vu-close` when topmost. */
  @property({ type: Boolean, reflect: true, converter: defaultTruePresenceConverter })
  closeOnEscape = true;

  @query("dialog")
  private dialogElement?: HTMLDialogElement;

  @query('[part="body"]')
  private _bodyElement?: HTMLElement;

  private _returnFocus: HTMLElement | null = null;
  /** With `growFromTrigger`: the control the dialog grew out of. */
  private _opener: HTMLElement | null = null;
  private _pressed: { el: HTMLElement; time: number } | null = null;
  private _focusTrap: FocusTrapHandle | null = null;
  private _isClosing = false;
  private _openAnimation: Animation | null = null;
  private _closeAnimation: Animation | null = null;
  private _highlightAnimation: Animation | null = null;
  /** Bumped to invalidate a pending close `finish` (reopen during close, disconnect). */
  private _closeToken = 0;
  /** Bumped to invalidate a pending `vu-afteropen` (close during open animation). */
  private _openToken = 0;
  private readonly _motion = new AnimationController(this);
  private readonly _bodyScroll = new ScrollFocusController(this, () => this._bodyElement);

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

  constructor() {
    super();
    ignoreNestedOpenEvents(this);
    this._handleCancel = this._handleCancel.bind(this);
  }

  onChromeSlotChange = (): void => {
    this._bodyScroll.refresh();
    this.requestUpdate();
  };

  override connectedCallback(): void {
    super.connectedCallback();
    if (this.growFromTrigger) this._watchPresses(true);
    // Re-attach after a DOM move (keep-alive, portal, reorder): firstUpdated does not run again,
    // and disconnect removed the native listeners and closed a showing dialog.
    if (!this.hasUpdated) return;
    this._bindNativeListeners();
    if (this.open) queueMicrotask(() => this._syncOpenState(false));
  }

  override disconnectedCallback(): void {
    this._watchPresses(false);
    const d = this.dialogElement;
    if (d) {
      d.removeEventListener("pointerdown", this._onBackdropPointerDown);
      d.removeEventListener("cancel", this._handleCancel as EventListener);
      d.removeEventListener("close", this._onNativeClose);
    }
    /* A close animation cancelled by disconnect must not run its finish later (double unlock,
       focus restore and events on a detached host). */
    this._closeToken++;
    this._openToken++;
    this._isClosing = false;
    this._teardownOverlay();
    super.disconnectedCallback();
    unlockDialogScroll(this);
    resetScrim(d, { backdrop: true });
    this._hideNative();
    this._restoreFocus();
  }

  override firstUpdated(): void {
    const d = this.dialogElement;
    if (!d) return;

    this._bindNativeListeners();

    if (this.open && !d.open) {
      this._syncOpenState(false);
    }
  }

  /** Native `<dialog>` listeners (idempotent: same handler references). */
  private _bindNativeListeners(): void {
    const d = this.dialogElement;
    if (!d) return;
    d.addEventListener("pointerdown", this._onBackdropPointerDown);
    d.addEventListener("cancel", this._handleCancel as EventListener);
    d.addEventListener("close", this._onNativeClose);
  }

  override requestUpdate(...args: Parameters<LitElement["requestUpdate"]>): void {
    super.requestUpdate(...args);
    /* Not in the update: `dialog.open = false; input.focus()` has to reach the input. */
    if (args[0] === "open" && !this.open) this._endModality();
  }

  override updated(changed: PropertyValues<this>): void {
    if (changed.has("growFromTrigger") && this.isConnected) {
      this._watchPresses(this.growFromTrigger);
    }
    if (changed.has("open")) {
      const previous = changed.get("open") as boolean;
      queueMicrotask(() => this._syncOpenState(previous));
    }
  }

  /** Opens the dialog (`open = true`). */
  show(): void {
    this.open = true;
  }

  /** Closes the dialog (`open = false`). */
  hide(): void {
    this.open = false;
  }

  /** Toggles `open`. */
  toggle(): void {
    this.open = !this.open;
  }

  /** Focuses the dialog element. */
  override focus(options?: FocusOptions): void {
    this.dialogElement?.focus(options);
  }

  private _watchPresses(on: boolean): void {
    this._pressed = null;
    window[on ? "addEventListener" : "removeEventListener"]("pointerdown", this._onPress, true);
  }

  private _onPress = (event: Event): void => {
    const el = event
      .composedPath()
      .find((node): node is HTMLElement => node instanceof HTMLElement && node.matches(PRESSABLE));
    this._pressed = el ? { el, time: performance.now() } : null;
  };

  private _findOpener(): HTMLElement | null {
    if (!this.growFromTrigger) return null;
    const focused = this._returnFocus;
    if (focused && focused !== document.body) return focused;
    const press = this._pressed;
    return press && performance.now() - press.time < PRESS_MEMORY_MS ? press.el : null;
  }

  private _onNativeClose = (): void => {
    if (!this.open) return;
    requestAnimationFrame(() => {
      if (this.isConnected && this.open && !this.dialogElement?.open) {
        this.dialogElement?.showModal();
      }
    });
  };

  private _syncOpenState(previousOpen: boolean): void {
    const dialog = this.dialogElement;
    if (!dialog || typeof dialog.showModal !== "function") return;
    /* Removed before this ran: showModal() would throw while the page is already locked. */
    if (this.open && !this.isConnected) return;

    if (this.open && !dialog.open && !dialog.hasAttribute("popover")) {
      devWarnMissingAccessibleName(
        this,
        !this._labelledBy && !this._ariaLabel,
        "Set `ariaLabel` or provide a `header` slot with visible title text.",
      );
      this._returnFocus = getDeepActiveElement() as HTMLElement | null;
      this._opener = this._findOpener();
      lockDialogScroll(this);
      if (typeof dialog.showModal === "function") {
        dialog.showModal();
      }
      /* Start the scrim fade in the same frame the backdrop appears (no full-opacity flash). */
      fadeScrimIn(dialog, { backdrop: true, scope: this });
      this._setupOverlay();
      this._emitLifecycle("vu-open");
      requestAnimationFrame(() => this._animateOpen());
      return;
    }

    /* Reopened while the close animation still runs: the dialog still shows, so keep the scroll
       lock and the element focus returns to; drop the pending close and play the enter motion. */
    if (this.open && (this._isClosing || !dialog.open)) {
      const wasClosing = this._isClosing;
      const frames = growFrames(dialog, this._opener, "open");
      this._closeToken++;
      this._isClosing = false;
      this._closeAnimation?.cancel();
      this._closeAnimation = null;
      if (!dialog.open) {
        dialog.removeAttribute("popover");
        dialog.showModal();
        this._setupOverlay();
      }
      /* Closed and reopened before the update: nothing was seen to close. */
      if (!wasClosing) return;
      /* Reverse the scrim from its current opacity. */
      fadeScrimIn(dialog, { backdrop: true, scope: this });
      this._emitLifecycle("vu-open");
      requestAnimationFrame(() => this._animateOpen(frames));
      return;
    }

    if (!this.open && previousOpen) {
      this._isClosing = true;
      this._animateClose();
    }
  }

  private _setupOverlay(): void {
    const dialog = this.dialogElement;
    if (!dialog) return;

    registerDismissible({
      host: this,
      onDismiss: () => {
        if (!isTopDismissible(this)) return;
        this._emitCloseIntent("escape");
      },
      canDismiss: () => this.open && !this.persistent && this.closeOnEscape,
    });

    this._focusTrap?.deactivate();
    this._focusTrap = activateFocusTrap(dialog);
    enterModalLayer(dialog);
  }

  private _teardownOverlay(): void {
    if (this.dialogElement) leaveModalLayer(this.dialogElement);
    unregisterDismissible(this);
    this._focusTrap?.deactivate({ restoreFocus: false });
    this._focusTrap = null;
  }

  /**
   * A modal `<dialog>` keeps the page inert until it closes, so focus could not reach what opens
   * next. Close it at once and let the exit motion play on the same element as a popover, which
   * stays in the top layer with its `::backdrop`.
   */
  private _endModality(): void {
    const dialog = this.dialogElement;
    if (!dialog?.open || typeof dialog.showPopover !== "function") return;
    /* Under a newer modal dialog nothing changes for focus, and a popover would jump above it. */
    if (topModalLayer() !== dialog) return;
    this._teardownOverlay();
    dialog.close();
    dialog.setAttribute("popover", "manual");
    dialog.showPopover();
    this._giveFocusBack(this._returnFocus);
  }

  /** Hides the native element, open as a dialog or as the popover of the exit motion. */
  private _hideNative(): void {
    const dialog = this.dialogElement;
    if (dialog?.open && typeof dialog.close === "function") dialog.close();
    dialog?.removeAttribute("popover");
  }

  private _animateOpen(frames?: Keyframe[] | null): void {
    const dialog = this.dialogElement;
    /* Closed again before this frame: do not cancel the running exit motion. */
    if (!dialog || !this.open) return;

    this._openAnimation?.cancel();
    this._closeAnimation?.cancel();
    const token = ++this._openToken;
    const onFinish = (): void => {
      if (token !== this._openToken || !this.open) return;
      this._emitLifecycle("vu-afteropen");
    };
    const grow = frames ?? growFrames(dialog, this._opener, "open");
    /* Soft-spring enter on --vu-duration-slow (AnimationController default). */
    this._openAnimation = grow
      ? this._motion.animate(dialog, grow, {
          duration: readMotionDurationMs(this, "slow"),
          easing: readMotionEasing(this, "enter"),
          fill: "none",
          onFinish,
        })
      : this._motion.enterFadeScaleSpring(dialog, { onFinish });
  }

  private _animateClose(): void {
    const dialog = this.dialogElement;
    if (!dialog) return;

    const shrink = growFrames(dialog, this._opener, "close");
    this._openAnimation?.cancel();
    this._closeAnimation?.cancel();
    this._openToken++;

    const token = ++this._closeToken;
    const finish = (): void => {
      if (token !== this._closeToken) return;
      this._closeToken++;
      this._teardownOverlay();
      this._hideNative();
      /* Drop the held scrim exit opacity so the next showModal starts clean. */
      resetScrim(dialog, { backdrop: true });
      /* Exit motion uses fill:forwards — drop it so a later showModal is not stuck at opacity 0. */
      this._closeAnimation?.cancel();
      this._closeAnimation = null;
      unlockDialogScroll(this);
      this._isClosing = false;
      this._restoreFocus();
      this._emitLifecycle("vu-afterclose");
    };

    /* Panel + scrim exit together on --vu-duration-exit (faster than enter). */
    fadeScrimOut(dialog, { backdrop: true, scope: this });
    this._closeAnimation = shrink
      ? this._motion.animate(dialog, shrink, {
          duration: readExitDurationMs(this),
          easing: readMotionEasing(this, "exit"),
          onFinish: finish,
        })
      : this._motion.exitFadeScale(dialog, { onFinish: finish });
  }

  private _emitLifecycle(name: string): void {
    this.dispatchEvent(new CustomEvent(name, { bubbles: true, composed: true }));
  }

  private _emitCloseIntent(reason: VuDialogCloseReason): void {
    if (this._isClosing) return;
    const allowed = this.dispatchEvent(
      new CustomEvent<VuDialogCloseDetail>("vu-close", {
        detail: { reason },
        bubbles: true,
        composed: true,
        cancelable: true,
      }),
    );
    if (!allowed) return;
  }

  private _handleCancel(event: Event): void {
    event.preventDefault();
    if (this.persistent || !this.closeOnEscape) {
      this._highlightDialog();
      return;
    }
    this._emitCloseIntent("escape");
  }

  private _highlightDialog(): void {
    const dialog = this.dialogElement;
    if (!dialog) return;

    this._highlightAnimation?.cancel();
    this._highlightAnimation = this._motion.highlightPulse(dialog, { scale: 1.05 });
  }

  private _giveFocusBack(target: HTMLElement | null): void {
    const own = this.dialogElement;
    const top = topModalLayer();
    if (target && top && top !== own) {
      /* Closed under a newer dialog: the page takes no focus until that one closes too. */
      focusAfterLayer.set(top, target);
      return;
    }
    returnFocusFrom(this, target);
    const next = own && focusAfterLayer.get(own);
    if (!next) return;
    focusAfterLayer.delete(own);
    /* Only when `target` did not take it: it was in the dialog below, which is gone. */
    returnFocusFrom(this, next);
  }

  private _restoreFocus(): void {
    const target = this._returnFocus;
    this._returnFocus = null;
    this._giveFocusBack(target);
  }

  private _onBackdropPointerDown = (event: PointerEvent): void => {
    const dialog = this.dialogElement;
    if (!dialog?.open || event.target !== dialog) return;

    if (this.persistent) {
      this._highlightDialog();
      return;
    }

    this._emitCloseIntent("backdrop");
  };

  /**
   * Number of footer actions: the children of a single wrapper (`<div slot="footer">…`), else the
   * slotted footer elements themselves. Drives the alert layout (stack from three).
   */
  private get _footerActionCount(): number {
    /* SSR shims have no `children`; the count settles on the client after hydration. */
    if (!this.children) return 0;
    const slotted = [...this.children].filter((c) => c.getAttribute("slot") === "footer");
    const only = slotted.length === 1 ? slotted[0] : undefined;
    return only && only.children.length > 0 ? only.children.length : slotted.length;
  }

  override render() {
    const scrolls = this._bodyScroll.active;
    const actions = this._footerActionCount;
    /* Alert action layout: one cell, a side-by-side pair, or a stack (three or more). */
    const actionLayout = !this.alert
      ? ""
      : actions >= 3
        ? "stack"
        : actions === 2
          ? "pair"
          : "single";
    return html`
      <dialog
        part="dialog"
        tabindex="-1"
        role=${ifDefined(this.alert ? "alertdialog" : undefined)}
        aria-modal="true"
        aria-label=${ifDefined(this._ariaLabel)}
        aria-labelledby=${ifDefined(this._labelledBy)}
        aria-describedby=${ifDefined(this._describedBy)}
      >
        <div part="header" id=${ifDefined(this._labelledBy)} class="header">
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
        <div part="footer" class="footer ${actionLayout}">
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
      </dialog>
    `;
  }
}
declare global {
  interface HTMLElementTagNameMap {
    "vu-dialog": VuDialog;
  }
}
