import { localized } from "@lit/localize";
import { LitElement, type PropertyValues } from "lit";
import { customElement, property, query } from "lit/decorators.js";
import { PopoverController } from "../internals/controllers/popover-controller.js";
import { getDeepActiveElement, isElementWithin } from "../internals/utils/focus.js";
import { canUseDocument, canUseRaf } from "../internals/utils/env.js";
import { ICONS } from "../internals/icon.js";
import { msg } from "../internals/utils/localize.js";
import {
  motionDurationMs,
  prefersReducedMotion,
  readMotionDurationMs,
} from "../internals/utils/motion.js";
import { flipChildren } from "../internals/utils/flip-layout.js";
import { staggerDelays } from "../internals/utils/stagger.js";
import { defaultTruePresenceConverter } from "../internals/utils/boolean-attribute.js";
import { VuButton } from "../button/button.js";
import { VuIcon } from "../icon/icon.js";
import { VuSpinner } from "../spinner/spinner.js";
import { syncNotificationAnchor } from "./internals/notification-anchor.js";
import {
  toPopoverAlign,
  toPopoverPlacement,
  normalizeNotificationPosition,
} from "./internals/notification-placement.js";
import {
  clearNotificationCallbacks,
  getNotificationCallbacks,
  setNotificationCallbacks,
} from "./internals/notification-callbacks.js";
import {
  clearNotificationContent,
  getNotificationContent,
  setNotificationContent,
} from "./internals/notification-content.js";
import {
  renderNotification,
  type NotificationRenderHost,
} from "./internals/notification.render.js";
import {
  clearNotificationTimeouts,
  createNotificationItem,
  notificationMatchesDuplicate,
} from "./internals/notification-store.js";
import { NotificationSwipeDismiss } from "./internals/notification-swipe.js";
import { NotificationDurationController } from "./internals/notification-duration.js";
import { queryNotificationItem } from "./internals/notification-dom.js";
import { NotificationListMotion } from "./internals/notification-list-motion.js";
import { NotificationModalHost } from "./internals/notification-modal-host.js";
import {
  animateNotificationExit,
  readNotificationMotionMs,
} from "./internals/notification-motion.js";
import { NotificationStackLayout } from "./internals/notification-stack.js";
import { captureToastUpdate, drawToastIcon } from "./internals/notification-update-motion.js";
import { notificationStyles } from "./notification.style.js";
import type {
  VuNotificationQueueDetail,
  VuNotificationAddInput,
  VuNotificationClearAllDetail,
  VuNotificationColor,
  VuNotificationItem,
  VuNotificationLayout,
  VuNotificationPosition,
  VuNotificationRemoveDetail,
  VuNotificationUpdateInput,
} from "./notification.types.js";
import { withComponentPresets } from "../internals/controllers/preset-controller.js";

export type {
  VuNotificationAction,
  VuNotificationQueueDetail,
  VuNotificationAddInput,
  VuNotificationClearAllDetail,
  VuNotificationColor,
  VuNotificationItem,
  VuNotificationLayout,
  VuNotificationPosition,
  VuNotificationPromiseMessages,
  VuNotificationRemoveDetail,
  VuNotificationState,
  VuNotificationTextAlign,
  VuNotificationUpdateInput,
  VuNotificationContentContext,
  VuNotificationContentFn,
} from "./notification.types.js";

/**
 * Toast ids are unique across every `vu-notification` instance: the callback /
 * content registries and `notify.close(id)` / `notify.update(id)` are keyed by id,
 * so per-instance counters made two providers' toasts collide.
 */
let nextNotificationId = 0;

/** Frames between a dismissal and the start of its exit transition (rAF + rAF), plus margin. */
const EXIT_START_FRAMES_MS = 40;

const DEFAULT_INTENT_ICON: Record<VuNotificationColor, string | null> = {
  default: null,
  primary: ICONS.intentInfo,
  success: ICONS.intentSuccess,
  warning: ICONS.intentWarning,
  danger: ICONS.intentDanger,
};

/** How long an announced toast stays in the live region: enough to be read, then no stale text. */
const ANNOUNCEMENT_MS = 7000;

type NotificationItemInternal = VuNotificationItem & {
  _timeout?: number;
  _expiresAt?: number;
  _remainingMs?: number;
};

/**
 * @element vu-notification
 *
 * @summary A notification component that renders the toast viewport.
 *
 * @status stable
 * @since 0.1.0
 *
 * @documentation https://velkinui.com/docs/components/notification
 * @dependency vu-icon
 * @dependency vu-button
 * @dependency vu-spinner
 *
 * @csspart base - Root wrapper.
 * @csspart anchor - Invisible viewport anchor for popover positioning.
 * @csspart panel - Popover panel listing toasts.
 * @csspart list - Vertical list or stack grid of toast items.
 * @csspart item - Individual toast surface.
 * @csspart media - Optional leading image.
 * @csspart row - Icon + text row.
 * @csspart icon - Leading status icon.
 * @csspart spinner - Loading indicator for promise toasts.
 * @csspart copy - Title and message column.
 * @csspart title - Toast title.
 * @csspart message - Toast body copy.
 * @csspart count - Duplicate merge badge.
 * @csspart action - Optional action button.
 * @csspart body - Custom toast body when `content` is provided.
 * @csspart close - Per-toast dismiss control.
 * @csspart progress - Auto-dismiss countdown bar.
 * @csspart overflow - Hidden-toast count badge in stack layout.
 *
 * @cssproperty --nt-item-width - Toast inline size.
 * @cssproperty --nt-viewport-offset - Fixed inset from the viewport edge (inherited; set on this element, the provider or an ancestor). Default: `var(--vu-space-2-5)`.
 * @cssproperty --nt-list-gap - Gap between toasts in list layout (inherited). Default: `var(--vu-space-2)`.
 * @cssproperty --nt-close-size - Dismiss control hit box (defaults smaller than Role D dismiss).
 * @cssproperty --nt-close-icon-size - Dismiss glyph size inside the hit box.
 * @cssproperty --nt-stack-hover-gap - Expanded stack gap between items.
 * @cssproperty --nt-stack-fan-limit - Max peeking layers in collapsed stack.
 * @cssproperty --nt-stack-peek - Peek offset per collapsed stack layer.
 * @cssproperty --nt-stack-scale-step - Scale reduction per collapsed stack layer.
 * @cssproperty --nt-motion-ms - List enter/exit transition duration.
 * @cssproperty --nt-stack-transition-ms - Stack expand/collapse transition duration.
 *
 * @property {VuNotificationPosition} position - Screen corner or center for the toast region. Default: `"bottom-end"`.
 * @property {VuNotificationLayout} layout - List or stack presentation. Default: `"list"`.
 * @property {VuNotificationItem[]} notifications - Current toast items. Default: `[]`.
 * @property {number} defaultDuration - Auto-dismiss ms when item duration is omitted; `0` disables. Default: `4000`.
 * @property {number} visibleToasts - Collapsed stack layers shown before overflow. Default: `3`.
 * @property {number} maxVisible - Max simultaneous toasts before oldest are dropped. Default: `5`.
 * @property {boolean} closable - Shows per-toast dismiss controls. Default: `true`.
 * @property {boolean} mergeDuplicates - Merges duplicate toasts and increments count. Default: `false`.
 * @property {string} closeLabel - Accessible name for dismiss; empty uses locale catalog. Default: `""`.
 * @property {boolean} showProgress - Shows auto-dismiss countdown bar on timed toasts. Default: `false`.
 * @property {boolean} pauseOnHover - Pauses auto-dismiss while the list is hovered. Default: `true`.
 * @property {boolean} pauseWhenHidden - Pauses auto-dismiss while the document is hidden. Default: `true`.
 * @property {boolean} expandOnClick - Pins stack expansion after clicking the pile. Default: `false`.
 * @property {boolean} showOverflowCount - Shows overflow count badge in stack layout. Default: `false`.
 * @property {boolean} swipeDismiss - Enables swipe-to-dismiss on each toast. Default: `false`.
 * @property {boolean} paused - Reading: whether auto-dismiss timers are paused right now (hover, focus, hidden tab, or this flag). Setting `true` holds every timer (e.g. while a modal is open) until set back to `false`. Reflected. Default: `false`.
 *
 * @method addNotification - Queues a toast; returns its id.
 * @method updateNotification - Patches an existing toast (promise flow).
 * @method removeNotification - Dismisses a toast by id.
 * @method clearNotifications - Dismisses every toast.
 * @method show - Opens the popover when items exist.
 * @method hide - Closes the popover.
 *
 * @fires {CustomEvent<VuNotificationQueueDetail>} vu-queue - When a toast is queued.
 * @fires {CustomEvent<VuNotificationRemoveDetail>} vu-remove - When a toast is removed.
 * @fires {CustomEvent<VuNotificationClearAllDetail>} vu-clear-all - When all toasts are cleared.
 */
@customElement("vu-notification")
@localized()
@withComponentPresets
export class VuNotification extends LitElement {
  static override styles = notificationStyles;

  static dependencies: Record<string, CustomElementConstructor> = {
    "vu-icon": VuIcon,
    "vu-button": VuButton,
    "vu-spinner": VuSpinner,
  };

  /** Screen corner or center for the toast region. */
  @property({ type: String, reflect: true }) position: VuNotificationPosition = "bottom-end";
  /** List or stack presentation. */
  @property({ type: String, reflect: true }) layout: VuNotificationLayout = "list";
  /** Current toast items. */
  @property({ type: Array, attribute: false }) notifications: NotificationItemInternal[] = [];
  /** Auto-dismiss ms when item duration is omitted; `0` disables. */
  @property({ type: Number }) defaultDuration = 4000;
  /** Max simultaneous toasts before oldest are dropped. */
  @property({ type: Number }) maxVisible = 5;
  /** Collapsed stack layers shown before overflow. */
  @property({ type: Number }) visibleToasts = 3;
  /** Shows per-toast dismiss controls. */
  @property({ type: Boolean, reflect: true, converter: defaultTruePresenceConverter }) closable =
    true;
  /** Merges duplicate toasts and increments count. */
  @property({ type: Boolean, reflect: true }) mergeDuplicates = false;
  /** Accessible name for dismiss; empty uses locale catalog. */
  @property({ type: String }) closeLabel = "";
  /** Shows auto-dismiss countdown bar on timed toasts. */
  @property({ type: Boolean, reflect: true }) showProgress = false;
  /** Pauses auto-dismiss while the list is hovered. */
  @property({ type: Boolean, reflect: true, converter: defaultTruePresenceConverter })
  pauseOnHover = true;
  /** Pauses auto-dismiss while the document is hidden. */
  @property({ type: Boolean, reflect: true, converter: defaultTruePresenceConverter })
  pauseWhenHidden = true;
  /** Pins stack expansion after clicking the pile. */
  @property({ type: Boolean, reflect: true }) expandOnClick = false;
  /** Shows overflow count badge in stack layout. */
  @property({ type: Boolean, reflect: true }) showOverflowCount = false;
  /** Enables swipe-to-dismiss on each toast. */
  @property({ type: Boolean, reflect: true }) swipeDismiss = false;
  /**
   * Reading returns whether auto-dismiss timers are paused right now (hover, focus,
   * hidden tab, or this flag). Setting `true` holds every timer until set back to
   * `false`; the other pause reasons still apply on top.
   */
  @property({ type: Boolean, reflect: true })
  get paused(): boolean {
    return this._effectivePaused;
  }
  set paused(value: boolean) {
    const next = Boolean(value);
    if (next === this._pausedByProp) return;
    this._pausedByProp = next;
    this._syncPaused();
  }

  /** Consumer pause via the `paused` setter. */
  private _pausedByProp = false;
  /** Effective pause state (getter value of `paused`). */
  private _effectivePaused = false;

  @query('[part="anchor"]')
  private _anchor?: HTMLElement;

  /** Holds the toasts inside an open modal dialog; `_toastRoot` is where they are now. */
  private readonly _modalHost = new NotificationModalHost(
    this,
    () => this._popover.open,
    () => {
      this._focusWithin = false;
      this._listHoverDepth = 0;
      this._syncPaused();
      /* A cancelled enter motion starts over for toasts that were not in place yet. */
      this._listMotion.disconnect();
      if (this.layout === "stack") this._stack.schedule();
      else this._listMotion.schedule(this._toastRoot, this.position);
    },
  );

  private get _toastRoot(): ShadowRoot | null {
    return this._modalHost.root;
  }

  private readonly _popover = new PopoverController(this, {
    getAnchor: () => this._anchor ?? null,
    getPopover: () => this._toastRoot?.querySelector<HTMLElement>('[part="panel"]') ?? null,
    getPlacement: () => toPopoverPlacement(this.position),
    getAlign: () => toPopoverAlign(this.position),
    getGap: () => 8,
    getPadding: () => 0,
    getMatchAnchorWidth: () => false,
    getMaxWidthToViewport: () => true,
    getMaxWidthMode: () => "cap",
    getFlip: () => false,
    cssVarLeft: "--nt-panel-left",
    cssVarTop: "--nt-panel-top",
    getPreset: () => "none",
    getDuration: () => motionDurationMs(readMotionDurationMs(this, "normal")),
    getCloseDuration: () => motionDurationMs(readMotionDurationMs(this, "fast")),
    /* A toast that changes its height moves the panel by itself, frame by frame. */
    getAnimateReposition: () => performance.now() > this._reshapeUntil,
    getRepositionMs: () => motionDurationMs(readMotionDurationMs(this, "fast")),
    getCloseOnEscape: () => false,
    getCloseOnOutside: () => false,
    getRestoreFocusOnClose: () => false,
    focusOnOpen: () => undefined,
    onPosition: () => this._modalHost.sync(),
  });

  private readonly _stack = new NotificationStackLayout(
    () => this._toastRoot,
    () => this.layout,
    () => this.position,
    () => this,
    () => {
      if (this._popover.open) this._popover.position?.();
    },
    () => this.expandOnClick,
  );

  private readonly _listMotion = new NotificationListMotion();

  /** Plays the change of a toast that was updated in place; set for the running update only. */
  private _playUpdate: (() => void) | null = null;
  private _reshapeUntil = 0;

  private readonly _swipe = new NotificationSwipeDismiss(
    () => this.position,
    (id) => queryNotificationItem(this._toastRoot, id),
    () => this,
    (id) => this.removeNotification(id),
  );

  private readonly _duration = new NotificationDurationController();

  private readonly _exitStarted = new Set<number>();
  /** Pending "finish removal" timers by toast id (cleared on teardown). */
  private readonly _removalTimers = new Map<number, number>();
  /** Pending `clearNotifications` stagger timers. */
  private readonly _clearTimers = new Set<number>();
  /** Toasts of a `clearNotifications` call that are still leaving; `vu-clear-all` follows the last. */
  private readonly _clearing = new Set<number>();
  /** Live-region text by toast id, with its pending write or expiry timer. */
  private readonly _announcements = new Map<number, { node: HTMLElement; timer: number }>();
  /** Microtask flag: a disconnect not followed by a same-task reconnect tears down. */
  private _teardownPending = false;

  private _listHoverDepth = 0;
  private _hiddenPaused = false;
  /** Keyboard / AT focus inside the toast list (WCAG 2.2.1: pause while focused). */
  private _focusWithin = false;
  /** The last input in the list was the pointer, so a dismissal must not leave focus in it. */
  private _pointerInput = false;
  /** Element focused before focus entered the toast list; focus returns here on removal. */
  private _returnFocusEl: HTMLElement | null = null;
  private readonly _onVisibilityChange = (): void => {
    this._hiddenPaused = document.hidden;
    this._syncPaused();
  };

  private get _shouldPause(): boolean {
    return (
      this._pausedByProp ||
      (this.pauseOnHover && this._listHoverDepth > 0) ||
      (this.pauseWhenHidden && this._hiddenPaused) ||
      this._focusWithin
    );
  }

  /** Pauses or resumes every auto-dismiss timer from hover, focus, visibility, and `paused`. */
  private _syncPaused(): void {
    const next = this._shouldPause;
    if (next) this._duration.pauseAll(this.notifications);
    else this._duration.resumeAll(this.notifications, (id) => this.removeNotification(id));
    if (next === this._effectivePaused) return;
    const old = this._effectivePaused;
    this._effectivePaused = next;
    this.requestUpdate("paused", old);
  }

  private get _renderHost(): NotificationRenderHost {
    return this as unknown as NotificationRenderHost;
  }

  private get _displayItems(): VuNotificationItem[] {
    const newest =
      this.maxVisible > 0 && this.notifications.length > this.maxVisible
        ? this.notifications.slice(-this.maxVisible)
        : this.notifications;
    return this.layout === "stack" ? [...newest].reverse() : newest;
  }

  get _overflowCount(): number {
    const active = this.notifications.filter((item) => !item.removing).length;
    if (this.layout === "stack" && active > 0) {
      const fanLimit = this._readStackFanLimit();
      return Math.max(0, active - fanLimit);
    }
    const displayed = this._displayItems.filter((item) => !item.removing).length;
    return Math.max(0, active - displayed);
  }

  get _allowsSwipe(): boolean {
    return this.swipeDismiss;
  }

  override willUpdate(changed: PropertyValues<this>): void {
    if (this.hasUpdated && (changed.has("pauseOnHover") || changed.has("pauseWhenHidden"))) {
      this._syncPaused();
    }
    if (changed.has("position")) {
      this.position = normalizeNotificationPosition(this.position);
    }
    const before = changed.has("notifications") && this.hasUpdated && changed.get("notifications");
    this._playUpdate = before
      ? captureToastUpdate(this, this._toastRoot, before, this.notifications)
      : null;
    /* List layout: toasts that stay glide into their new slots when one is added or removed
       (FLIP, transform only). Measured here, before the DOM update; the stack layout animates its
       own frames. */
    if (
      changed.has("notifications") &&
      !this._playUpdate &&
      !changed.has("layout") &&
      this.layout === "list" &&
      this.hasUpdated
    ) {
      void flipChildren(
        () => this._toastRoot?.querySelectorAll('[part="item"]:not(.is-removing)') ?? [],
        () => this.updateComplete,
        { scope: this, easing: "interactive" },
      );
    }
  }

  /**
   * Delay before a dismissed toast leaves the DOM: its exit transition (`--nt-exit-ms`, 0 under
   * reduced motion) plus the two frames `_runExitAnimations` waits before starting it.
   */
  private _removalDelayMs(): number {
    const exitMs = readNotificationMotionMs(this, this.layout, "exit");
    return exitMs > 0 ? exitMs + EXIT_START_FRAMES_MS : 0;
  }

  override connectedCallback(): void {
    super.connectedCallback();
    if (canUseDocument()) {
      document.addEventListener("visibilitychange", this._onVisibilityChange);
    }
    // Re-attach after a move (reparent / portal): toasts and timers survived the
    // disconnect, so only the shown popover (hidden on removal) needs restoring.
    this._teardownPending = false;
    this._modalHost.connect();
    if (this.hasUpdated && this.notifications.length > 0) {
      this._popover.refreshTargets();
      this._popover.openPopover();
      if (this.layout === "stack") this._stack.schedule();
    }
  }

  override firstUpdated(): void {
    this._modalHost.connect();
    this._syncViewportTokens();
    this._syncAnchor();
    this._popover.refreshTargets();
    if (this.notifications.length > 0) this._openPopover();
  }

  override updated(changed: PropertyValues<this>): void {
    this._modalHost.sync();
    const before = changed.get("notifications");
    if (before) {
      const known = new Set(before.map((item) => item.id));
      for (const { id } of this.notifications) {
        if (!known.has(id)) drawToastIcon(this, this._toastRoot, id);
      }
    }
    if (this._playUpdate) {
      this._reshapeUntil =
        performance.now() + readMotionDurationMs(this, "slow") + EXIT_START_FRAMES_MS;
      this._playUpdate();
      this._playUpdate = null;
    }
    if (changed.has("visibleToasts")) {
      this._syncViewportTokens();
    }

    if (changed.has("position")) {
      this._syncAnchor();
      if (this._popover.open) this._popover.position?.();
    }

    if (changed.has("notifications")) {
      if (this.notifications.length > 0) this._openPopover();
      else this._closePopover();
    }

    if (changed.has("notifications") || changed.has("layout") || changed.has("position")) {
      if (this.layout === "stack") {
        if (changed.has("layout")) {
          this._toastRoot?.querySelectorAll<HTMLElement>('[part="item"]').forEach((el) => {
            el.classList.remove("is-list-mounted");
          });
        }
        this._stack.retainExpandedOnUpdate();
        const deferStack =
          changed.has("notifications") && this.notifications.some((item) => item.removing);
        if (!deferStack) {
          this._stack.schedule();
        }
      } else {
        if (changed.has("layout")) {
          this._listMotion.resetStackInlineStyles(this._toastRoot);
        }
        this._listMotion.schedule(this._toastRoot, this.position);
      }
    }

    if (changed.has("notifications") && canUseRaf()) {
      requestAnimationFrame(() => {
        this._runExitAnimations();
        if (this.layout === "stack" && this.notifications.some((item) => item.removing)) {
          this._stack.schedule();
        }
      });
    }
  }

  override disconnectedCallback(): void {
    if (canUseDocument()) {
      document.removeEventListener("visibilitychange", this._onVisibilityChange);
    }
    this._modalHost.disconnect();
    this._stack.disconnect();
    this._listMotion.disconnect();
    this._focusWithin = false;
    this._listHoverDepth = 0;
    super.disconnectedCallback();
    // A move (remove + insert in the same task) reconnects before this microtask and
    // keeps every toast. A real unmount drops this instance's toasts and timers.
    this._teardownPending = true;
    queueMicrotask(() => {
      if (!this._teardownPending || this.isConnected) return;
      this._teardownPending = false;
      this._teardown();
    });
  }

  /** Drops every toast, timer, callback, and content entry owned by this instance. */
  private _teardown(): void {
    for (const timer of this._removalTimers.values()) clearTimeout(timer);
    this._removalTimers.clear();
    for (const timer of this._clearTimers) clearTimeout(timer);
    this._clearTimers.clear();
    this._clearing.clear();
    for (const id of [...this._announcements.keys()]) this._dropAnnouncement(id);
    clearNotificationTimeouts(this.notifications);
    // Only this instance's toasts: other providers keep their callbacks and content.
    for (const item of this.notifications) {
      clearNotificationCallbacks(item.id);
      clearNotificationContent(item.id);
    }
    this._exitStarted.clear();
    this.notifications = [];
  }

  /** Queues a toast; returns its id. */
  addNotification(input: VuNotificationAddInput): number {
    if (this.mergeDuplicates) {
      const index = this.notifications.findIndex((item) =>
        notificationMatchesDuplicate(item, input),
      );
      if (index !== -1) {
        const existing = { ...this.notifications[index] };
        existing.count = (existing.count || 1) + 1;
        this._applyDuration(existing, input.duration);
        this._registerCallbacks(existing.id, input);
        this.notifications = [
          ...this.notifications.slice(0, index),
          existing,
          ...this.notifications.slice(index + 1),
        ];
        return existing.id;
      }
    }

    this._trimOverflow();
    const item = createNotificationItem(++nextNotificationId, input, {
      closable: this.closable,
    }) as NotificationItemInternal;
    this._registerContent(item.id, input);
    this._applyDuration(item, input.duration);
    this._registerCallbacks(item.id, input);
    this.notifications = [...this.notifications, item];
    this._announce(item.id);
    this.dispatchEvent(
      new CustomEvent<VuNotificationQueueDetail>("vu-queue", {
        detail: { item },
        bubbles: true,
        composed: true,
      }),
    );
    return item.id;
  }

  /** Patches an existing toast; ignored once the toast is leaving. */
  updateNotification(id: number, patch: VuNotificationUpdateInput): void {
    const index = this.notifications.findIndex((item) => item.id === id);
    if (index === -1) return;
    const current = this.notifications[index];
    if (current.removing) return;
    const merged: VuNotificationAddInput = {
      title: patch.title ?? current.title,
      message: patch.message ?? current.message,
      color: patch.color ?? current.color,
      duration: patch.duration !== undefined ? patch.duration : current.duration,
      image: patch.image ?? current.image,
      imageAlt: patch.imageAlt ?? current.imageAlt,
      icon: patch.icon !== undefined ? patch.icon : current.icon,
      textAlign: patch.textAlign ?? current.textAlign,
      state: patch.state ?? current.state,
      action: patch.action ?? (current.actionLabel ? { label: current.actionLabel } : undefined),
      closable: patch.closable ?? current.closable,
      itemClass: patch.itemClass ?? current.itemClass,
      itemStyle: patch.itemStyle ?? current.itemStyle,
      /* An explicit `content: undefined` goes back to the title / message layout. */
      content: "content" in patch ? patch.content : getNotificationContent(id),
    };
    const updated = {
      ...createNotificationItem(id, merged, {
        closable: this.closable,
      }),
      count: current.count,
      removing: false,
      _timeout: current._timeout,
    } as NotificationItemInternal;
    if (merged.content) this._registerContent(id, merged);
    else clearNotificationContent(id);
    this._applyDuration(updated, merged.duration);
    this._registerCallbacks(id, patch);
    this.notifications = [
      ...this.notifications.slice(0, index),
      updated,
      ...this.notifications.slice(index + 1),
    ];
    this._announce(id);
  }

  /** Dismisses a toast by id. */
  removeNotification(id: number): void {
    const index = this.notifications.findIndex((item) => item.id === id);
    if (index === -1) return;
    // Already exiting: a second call would dispatch `vu-remove` / `onClose` twice.
    if (this.notifications[index].removing) return;
    this._moveFocusOffRemovedToast(id);
    const item = { ...this.notifications[index] };
    if (item._timeout) clearTimeout(item._timeout);
    item.removing = true;
    this.notifications = [
      ...this.notifications.slice(0, index),
      item,
      ...this.notifications.slice(index + 1),
    ];
    const timer = window.setTimeout(() => {
      this._removalTimers.delete(id);
      this.notifications = this.notifications.filter((entry) => entry.id !== id);
      getNotificationCallbacks(id)?.onClose?.();
      clearNotificationCallbacks(id);
      clearNotificationContent(id);
      this._emitRemoved(id);
    }, this._removalDelayMs());
    this._removalTimers.set(id, timer);
  }

  /** Dismisses every toast. */
  clearNotifications(): void {
    const ids = this.notifications.map((item) => item.id);
    if (!ids.length) return;
    clearNotificationTimeouts(this.notifications);
    this._clearing.clear();
    const later = (fn: () => void, ms: number) => {
      const timer = window.setTimeout(() => {
        this._clearTimers.delete(timer);
        fn();
      }, ms);
      this._clearTimers.add(timer);
    };
    /* Shared list choreography (~30ms steps, capped total); all at once under reduced motion. */
    const removalMs = this._removalDelayMs();
    const delays = prefersReducedMotion()
      ? ids.map(() => 0)
      : staggerDelays(ids.length, { durationMs: removalMs });
    ids.forEach((id, index) => {
      this._clearing.add(id);
      later(() => this.removeNotification(id), delays[index] ?? 0);
    });
  }

  /** Reports a toast that left the list, and the end of `clearNotifications` after the last one. */
  private _emitRemoved(id: number): void {
    this.dispatchEvent(
      new CustomEvent<VuNotificationRemoveDetail>("vu-remove", {
        detail: { id },
        bubbles: true,
        composed: true,
      }),
    );
    if (!this._clearing.delete(id) || this._clearing.size > 0) return;
    this.dispatchEvent(
      new CustomEvent<VuNotificationClearAllDetail>("vu-clear-all", {
        detail: {},
        bubbles: true,
        composed: true,
      }),
    );
  }

  /** Opens the popover when items exist. */
  show(): void {
    this._openPopover();
  }

  /** Closes the popover. */
  hide(): void {
    this._closePopover();
  }

  _closeLabelText(): string {
    return (
      this.closeLabel.trim() ||
      String(msg("Dismiss notification", { desc: "Accessible name for toast dismiss control." }))
    );
  }

  _resolveIcon(item: VuNotificationItem): string | null {
    if (item.state === "loading") return null;
    if (item.icon === "") return null;
    if (item.icon) return item.icon;
    return DEFAULT_INTENT_ICON[item.color];
  }

  _showClose(item: VuNotificationItem): boolean {
    return item.closable && this.closable;
  }

  _onDismiss(id: number): void {
    this.removeNotification(id);
  }

  _onAction(id: number): void {
    getNotificationCallbacks(id)?.onAction?.();
  }

  _onListPointerEnter(): void {
    this._listHoverDepth += 1;
    if (this._listHoverDepth === 1) this._syncPaused();
  }

  _onListPointerLeave(): void {
    this._listHoverDepth = Math.max(0, this._listHoverDepth - 1);
    if (this._listHoverDepth === 0) this._syncPaused();
  }

  _onListPointerDown(): void {
    this._pointerInput = true;
  }

  /**
   * A click on a button of a toast leaves the focus where it is. Safari does not focus a clicked
   * button but what is around it, so a field in the open dialog would lose the focus for good.
   */
  _onListMouseDown(event: MouseEvent): void {
    if ((event.target as Element).closest("button")) event.preventDefault();
  }

  /** Focus entering the list pauses auto-dismiss so keyboard users can reach actions. */
  _onListFocusIn(event: FocusEvent): void {
    if (this._focusWithin) return;
    const from = event.relatedTarget;
    const list = event.currentTarget as HTMLElement;
    this._returnFocusEl = from instanceof HTMLElement && !isElementWithin(list, from) ? from : null;
    this._focusWithin = true;
    this._syncPaused();
  }

  _onListFocusOut(event: FocusEvent): void {
    const list = event.currentTarget as HTMLElement;
    const to = event.relatedTarget;
    if (to instanceof Node && isElementWithin(list, to)) return;
    this._focusWithin = false;
    this._pointerInput = false;
    this._syncPaused();
  }

  /** Escape dismisses the focused toast — only while focus is inside the toast region. */
  _onListKeydown(event: KeyboardEvent): void {
    this._pointerInput = false;
    if (event.key !== "Escape" || event.defaultPrevented) return;
    const id = this._focusedToastId() ?? this._frontToastId();
    if (id == null) return;
    event.preventDefault();
    event.stopPropagation();
    this.removeNotification(id);
  }

  _onItemPointerDown(id: number, event: PointerEvent): void {
    this._swipe.onPointerDown(id, event);
  }

  _onItemPointerMove(id: number, event: PointerEvent): void {
    this._swipe.onPointerMove(id, event);
  }

  _onItemPointerUp(id: number, event: PointerEvent): void {
    this._swipe.onPointerUp(id, event);
  }

  _onItemPointerCancel(): void {
    this._swipe.onPointerCancel();
  }

  private _registerCallbacks(id: number, input: VuNotificationAddInput): void {
    if (!input.onClose && !input.action?.onPress) return;
    setNotificationCallbacks(id, {
      onClose: input.onClose,
      onAction: input.action?.onPress,
    });
  }

  private _registerContent(id: number, input: VuNotificationAddInput): void {
    if (!input.content) return;
    setNotificationContent(id, input.content);
  }

  private _applyDuration(item: NotificationItemInternal, duration?: number | null): void {
    // Errors stay until dismissed unless the caller set a duration (failures need acknowledging).
    if (duration === undefined && item.color === "danger") duration = null;
    this._duration.apply(item, duration, this.defaultDuration, (id) => this.removeNotification(id));
    // Arriving while paused (hover / focus / hidden tab): hold the timer until resume.
    if (this._shouldPause) this._duration.pauseAll([item]);
  }

  /** Id of the toast containing focus, if any. */
  private _focusedToastId(): number | null {
    const active = getDeepActiveElement();
    if (!active) return null;
    for (const item of this.notifications) {
      if (item.removing) continue;
      const el = queryNotificationItem(this._toastRoot, item.id);
      if (el && isElementWithin(el, active)) return item.id;
    }
    return null;
  }

  private _frontToastId(): number | null {
    return [...this.notifications].reverse().find((item) => !item.removing)?.id ?? null;
  }

  /**
   * When the toast being removed holds focus, move focus to the next toast (or back
   * to where it came from) instead of letting it drop to `<body>` (WCAG 2.4.3).
   * After a mouse click or a tap it always goes back: focus left in the list would keep every
   * other toast paused.
   */
  private _moveFocusOffRemovedToast(id: number): void {
    if (this._focusedToastId() !== id) return;
    const next = this._pointerInput
      ? undefined
      : this.notifications.find((item) => item.id !== id && !item.removing);
    const nextEl = next ? queryNotificationItem(this._toastRoot, next.id) : null;
    const target =
      nextEl?.querySelector<HTMLElement>('[part="close"], [part="action"], button, [href]') ??
      (this._returnFocusEl?.isConnected ? this._returnFocusEl : null);
    if (target) {
      target.focus();
      return;
    }
    (getDeepActiveElement() as HTMLElement | null)?.blur?.();
  }

  /**
   * Announces a toast through the persistent live regions. Freshly inserted
   * `aria-live` nodes are not reliably announced by major screen readers.
   */
  private _announce(id: number): void {
    if (!canUseDocument()) return;
    void this.updateComplete.then(() => {
      const item = this.notifications.find((entry) => entry.id === id);
      if (!item || item.removing) return;
      const el = queryNotificationItem(this._toastRoot, id);
      const source = el?.querySelector('[part="copy"], [part="body"]') ?? el;
      const text = (source?.textContent ?? "").replace(/\s+/g, " ").trim();
      const region = this._toastRoot?.querySelector<HTMLElement>(
        item.color === "danger" ? '[data-live="assertive"]' : '[data-live="polite"]',
      );
      if (!region || !text) return;
      /* One node per toast: toasts that arrive together must not overwrite each other. */
      this._dropAnnouncement(id);
      const node = document.createElement("div");
      node.textContent = text;
      const timer = window.setTimeout(() => {
        region.append(node);
        const expiry = window.setTimeout(() => this._dropAnnouncement(id), ANNOUNCEMENT_MS);
        this._announcements.set(id, { node, timer: expiry });
      }, 50);
      this._announcements.set(id, { node, timer });
    });
  }

  /** Cancels or removes what the live regions hold for a toast. */
  private _dropAnnouncement(id: number): void {
    const entry = this._announcements.get(id);
    if (!entry) return;
    clearTimeout(entry.timer);
    entry.node.remove();
    this._announcements.delete(id);
  }

  private _readStackFanLimit(): number {
    const style = getComputedStyle(this);
    return Number.parseInt(style.getPropertyValue("--nt-stack-fan-limit"), 10) || 3;
  }

  private _syncViewportTokens(): void {
    this.style.setProperty("--nt-stack-fan-limit", String(Math.max(1, this.visibleToasts)));
  }

  private _trimOverflow(): void {
    if (this.maxVisible <= 0) return;
    while (this.notifications.filter((item) => !item.removing).length >= this.maxVisible) {
      const oldest = this.notifications.find((item) => !item.removing);
      if (!oldest) break;
      if (oldest._timeout) clearTimeout(oldest._timeout);
      this._moveFocusOffRemovedToast(oldest.id);
      const onClose = getNotificationCallbacks(oldest.id)?.onClose;
      clearNotificationCallbacks(oldest.id);
      clearNotificationContent(oldest.id);
      this.notifications = this.notifications.filter((item) => item.id !== oldest.id);
      onClose?.();
      this._emitRemoved(oldest.id);
    }
  }

  private _syncAnchor(): void {
    if (!this._anchor) return;
    syncNotificationAnchor(this._anchor, this.position);
  }

  private _openPopover(): void {
    if (!this._popover.open && this.notifications.length > 0) {
      this._popover.openPopover();
    }
  }

  private _closePopover(): void {
    if (this._popover.open) {
      this._popover.closePopover("api");
    }
  }

  private _runExitAnimations(): void {
    /* Exits run on --nt-exit-ms (--vu-duration-exit): faster than the enter. */
    const ms = readNotificationMotionMs(this, this.layout, "exit");
    const activeIds = new Set(this.notifications.map((item) => item.id));

    for (const id of this._exitStarted) {
      if (!activeIds.has(id)) this._exitStarted.delete(id);
    }

    for (const item of this._displayItems) {
      if (!item.removing || this._exitStarted.has(item.id)) continue;
      const el = queryNotificationItem(this._toastRoot, item.id);
      if (!el) continue;
      this._exitStarted.add(item.id);
      animateNotificationExit(el, this.position, this.layout, ms);
    }
  }

  override render() {
    return renderNotification(this._renderHost);
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "vu-notification": VuNotification;
  }
}
