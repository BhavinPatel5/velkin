import { html, LitElement, nothing, type PropertyValues } from "lit";
import { localized } from "@lit/localize";
import { customElement, property, query, state } from "lit/decorators.js";
import { when } from "lit/directives/when.js";
import { VuButton } from "../button/button.js";
import { VuIcon } from "../icon/icon.js";
import { ICONS } from "../internals/icon.js";
import { canUseRaf, canUseResizeObserver } from "../internals/utils/env.js";
import { msg } from "../internals/utils/localize.js";
import { defaultTruePresenceConverter } from "../internals/utils/boolean-attribute.js";
import type { VuChatLoadOlderDetail, VuChatSize } from "../internals/ai/chat-types.js";
import { isNearScrollEnd, scrollElementToEnd } from "./internals/chat-autoscroll.js";
import {
  assignedChatMessages,
  createChatLogVirtualState,
  syncChatLogVirtualizer,
  teardownChatLogVirtualizer,
} from "./internals/chat-log-virtualize.js";
import { ChatArrivals } from "./internals/chat-arrivals.js";
import { clearTyping } from "../internals/ai/typing-leave.js";
import { chatStyles } from "./chat.style.js";
import { withComponentPresets } from "../internals/controllers/preset-controller.js";
import { SlotPresenceController } from "../internals/controllers/slot-presence.js";

export type { VuChatLoadOlderDetail, VuChatSize } from "./chat.types.js";

/**
 * @element vu-chat
 *
 * @summary A chat component with message scroller, autoscroll, and composer slot.
 *
 * @status stable
 * @since 0.1.0
 *
 * @documentation https://velkinui.com/docs/components/chat
 * @dependency vu-button
 * @dependency vu-icon
 *
 * @slot header - Thread header chrome.
 * @slot empty - Empty-state content when no messages are slotted.
 * @slot composer - Composer region under the log.
 * @slot footer - Footer under the composer.
 * @slot - Message list children.
 *
 * @property {VuChatSize} size - Chrome density.
 * @property {boolean} autoscroll - Stick to bottom when near end.
 * @property {boolean} loadingOlder - Load-older pending state.
 * @property {boolean} hideLoadOlder - Hides the load-older control, for threads with no older history. Default: `false`.
 * @property {boolean} busy - A reply is streaming; the log is marked `aria-busy` so screen readers read it once it is complete. Default: `false`.
 * @property {boolean} virtualize - Window slotted messages with the native virtualizer.
 * @property {string} ariaLabel - Accessible name for the message log.
 * @property {string} jumpLabel - Jump-to-latest label override.
 * @property {string} loadOlderLabel - Load-older label override.
 *
 * @method scrollToBottom - Scrolls the log to the latest message.
 * @method focusComposer - Focuses a slotted vu-chat-composer when present.
 *
 * @fires {CustomEvent<VuChatLoadOlderDetail>} vu-load-older - User requested older history.
 *
 * @csspart base - Outer shell.
 * @csspart header - Header region.
 * @csspart log - Message log chrome (load-older + empty + messages).
 * @csspart messages - Scrollable message list.
 * @csspart empty - Empty state.
 * @csspart jump - Jump-to-latest control.
 * @csspart load-older - Load-older control.
 * @csspart composer - Composer region.
 * @csspart footer - Footer region.
 *
 * @cssproperty --chat-surface-radius - Shell corner radius. Default: `var(--vu-radius-surface)`.
 */
@customElement("vu-chat")
@localized()
@withComponentPresets
export class VuChat extends LitElement {
  /* Marks filled slots on the host so empty regions hide in every engine. */
  private readonly slotPresence = new SlotPresenceController(this);
  static override styles = chatStyles;

  static dependencies: Record<string, CustomElementConstructor> = {
    "vu-button": VuButton,
    "vu-icon": VuIcon,
  };

  /** Chrome density. */
  @property({ type: String, reflect: true })
  size: VuChatSize = "md";

  /** Stick to bottom when near end. */
  @property({ type: Boolean, converter: defaultTruePresenceConverter })
  autoscroll = true;

  /** Load-older pending state. */
  @property({ type: Boolean, reflect: true })
  loadingOlder = false;

  /** Hides the load-older control, for threads with no older history. */
  @property({ type: Boolean, reflect: true })
  hideLoadOlder = false;

  /** A reply is streaming. */
  @property({ type: Boolean, reflect: true })
  busy = false;

  /** Window slotted messages with the native virtualizer. */
  @property({ type: Boolean, reflect: true })
  virtualize = false;

  /** Accessible name for the message log. */
  @property({ type: String })
  override ariaLabel = "";

  /** Host `aria-label` names the inner log (the `ariaLabel` prop maps to `arialabel`). */
  static override get observedAttributes(): string[] {
    return [...super.observedAttributes, "aria-label"];
  }

  override attributeChangedCallback(name: string, old: string | null, value: string | null): void {
    super.attributeChangedCallback(name, old, value);
    if (name === "aria-label" && old !== value) this.requestUpdate();
  }

  /** Jump-to-latest label override. */
  @property({ type: String })
  jumpLabel = "";

  /** Load-older label override. */
  @property({ type: String })
  loadOlderLabel = "";

  @state()
  private _showJump = false;

  /** The messages overflow, so the list takes focus and scrolls with the keyboard. */
  @state()
  private _scrollable = false;

  @query('[part="log"]')
  private _log!: HTMLElement;

  @query('[part="messages"]')
  private _messages!: HTMLElement;

  @query('[part="messages"] slot')
  private _messagesSlot!: HTMLSlotElement;

  private _nearBottom = true;
  /** The reader moved up from the end, even slightly: growing content must not pull them back. */
  private _movedUp = false;
  private _lastScrollTop = 0;
  /** A shorter log lowered `scrollTop`; the `scroll` event for it is still to come. */
  private _clamped = false;
  private _sizeObserver: ResizeObserver | null = null;
  /** Observed elements; false until the first report, which every observation starts with. */
  private _observed = new Map<Element, boolean>();
  private _logVirtual = createChatLogVirtualState();
  private readonly _arrivals = new ChatArrivals(this);

  /** Scrolls the log to the latest message. */
  scrollToBottom(): void {
    const scroller = this._messages ?? this._log;
    if (scroller) scrollElementToEnd(scroller);
    this._nearBottom = true;
    this._movedUp = false;
    this._showJump = false;
  }

  /** Jump button: it disappears at the end of the log, so focus moves to the messages. */
  private _jump(): void {
    this._messages?.focus({ preventScroll: true });
    this.scrollToBottom();
  }

  private _measureOverflow(): void {
    const scroller = this._messages;
    if (scroller) this._scrollable = scroller.scrollHeight > scroller.clientHeight + 1;
  }

  /** Focuses a slotted vu-chat-composer when present. */
  focusComposer(): void {
    const composer = this.querySelector("vu-chat-composer") as
      (HTMLElement & { focusInput?: () => void }) | null;
    composer?.focusInput?.();
  }

  private _onScroll = (): void => {
    const scroller = this._messages ?? this._log;
    if (!scroller) return;
    const moved = scroller.scrollTop - this._lastScrollTop;
    const clamped = this._clamped && moved === 0;
    this._clamped = false;
    this._lastScrollTop = scroller.scrollTop;
    if (moved < 0) this._movedUp = true;
    if (isNearScrollEnd(scroller, 2)) this._movedUp = false;
    // On the way down to the end (our own smooth scroll) or after a clamp the log still follows.
    const following =
      this.autoscroll && !this.virtualize && this._nearBottom && (moved > 0 || clamped);
    this._nearBottom = following || isNearScrollEnd(scroller);
    this._showJump = !this._nearBottom;
    this._measureOverflow();
  };

  /** Lower but at the end, before any `scroll` event: the log got shorter, the reader did not move. */
  private _noteClamp(): void {
    const scroller = this._messages;
    if (!scroller || scroller.scrollTop >= this._lastScrollTop) return;
    if (!isNearScrollEnd(scroller, 2)) return;
    this._lastScrollTop = scroller.scrollTop;
    this._clamped = true;
  }

  /** A streamed reply grows without adding a message or firing `scroll`. */
  private _onContentResize = (entries: ResizeObserverEntry[]): void => {
    this._noteClamp();
    this._measureOverflow();
    let grew = false;
    for (const { target } of entries) {
      if (this._observed.get(target)) grew = true;
      else this._observed.set(target, true);
    }
    // The virtualizer follows on its own; a new message is followed on `slotchange`.
    const scroller = this._messages;
    if (!grew || this.virtualize || !scroller) return;
    if (this.autoscroll && this._nearBottom && !this._movedUp) {
      // Instant: chunks arrive faster than a smooth scroll can finish.
      scrollElementToEnd(scroller, true);
      return;
    }
    this._nearBottom = isNearScrollEnd(scroller);
    this._showJump = !this._nearBottom;
  };

  private _observeSizes(): void {
    const observer = this._sizeObserver;
    if (!observer || !this._messages) return;
    const current = new Set<Element>([this._messages, ...assignedChatMessages(this._messagesSlot)]);
    for (const el of [...this._observed.keys()]) {
      if (current.has(el)) continue;
      observer.unobserve(el);
      this._observed.delete(el);
    }
    for (const el of current) {
      if (this._observed.has(el)) continue;
      this._observed.set(el, false);
      observer.observe(el);
    }
  }

  /** A removed message reports no resize, so ask for a report after the next layout. */
  private _reportNextLayout(): void {
    const observer = this._sizeObserver;
    if (!observer || !this._messages) return;
    observer.unobserve(this._messages);
    this._observed.set(this._messages, false);
    observer.observe(this._messages);
  }

  private _startTracking(): void {
    this._messages?.addEventListener("scroll", this._onScroll, { passive: true });
    this._lastScrollTop = this._messages?.scrollTop ?? 0;
    if (canUseResizeObserver()) this._sizeObserver = new ResizeObserver(this._onContentResize);
    this._observeSizes();
  }

  private _onMessagesSlotChange = (): void => {
    this.requestUpdate();
    this._observeSizes();
    this._arrivals.changed(assignedChatMessages(this._messagesSlot), this._messages);
    this._reportNextLayout();
    if (this.autoscroll && this._nearBottom && canUseRaf()) {
      requestAnimationFrame(() => this.scrollToBottom());
    }
  };

  private _onSubmit = (): void => this._arrivals.sent();

  private _syncLogVirtualizer(): void {
    syncChatLogVirtualizer({
      state: this._logVirtual,
      virtualize: this.virtualize,
      autoscroll: this.autoscroll,
      messages: this._messages,
      slot: this._messagesSlot,
    });
  }

  private _loadOlder(): void {
    this.dispatchEvent(
      new CustomEvent<VuChatLoadOlderDetail>("vu-load-older", {
        detail: { reason: "user" },
        bubbles: true,
        composed: true,
      }),
    );
  }

  override connectedCallback(): void {
    super.connectedCallback();
    // Re-attach after a DOM move: neither firstUpdated nor slotchange runs again.
    this.addEventListener("vu-submit", this._onSubmit);
    if (this.hasUpdated) {
      this._startTracking();
      this._arrivals.reset(assignedChatMessages(this._messagesSlot));
      this._onMessagesSlotChange();
    }
  }

  override firstUpdated(): void {
    this._startTracking();
    this._arrivals.reset(assignedChatMessages(this._messagesSlot));
    this._syncLogVirtualizer();
  }

  protected override updated(changed: PropertyValues): void {
    if (changed.has("virtualize") || changed.has("autoscroll") || this.virtualize) {
      this._syncLogVirtualizer();
    }
  }

  override disconnectedCallback(): void {
    this.removeEventListener("vu-submit", this._onSubmit);
    clearTyping(this._messages);
    this._messages?.removeEventListener("scroll", this._onScroll);
    this._sizeObserver?.disconnect();
    this._sizeObserver = null;
    this._observed.clear();
    teardownChatLogVirtualizer(this._logVirtual, this._messagesSlot, this._messages);
    super.disconnectedCallback();
  }

  override render() {
    const logLabel =
      this.ariaLabel.trim() ||
      this.getAttribute("aria-label")?.trim() ||
      msg("Chat messages", { desc: "Accessible name for the chat message log." });
    const jump =
      this.jumpLabel.trim() ||
      msg("Jump to Latest", { desc: "Scroll chat log to the newest messages." });
    const older =
      this.loadOlderLabel.trim() ||
      msg("Load Older Messages", { desc: "Request older chat history." });

    return html`
      <div part="base">
        <div part="header">
          <slot name="header"></slot>
        </div>
        <div
          part="log"
          role="log"
          aria-live="polite"
          aria-relevant="additions"
          aria-busy=${this.busy ? "true" : "false"}
          aria-label=${logLabel}
        >
          ${when(
            !this.hideLoadOlder,
            () => html`
              <vu-button
                part="load-older"
                size="sm"
                variant="ghost"
                ?loading=${this.loadingOlder}
                @click=${this._loadOlder}
              >
                ${older}
              </vu-button>
            `,
          )}
          <div part="empty">
            <slot name="empty"></slot>
          </div>
          <div
            part="messages"
            role=${this._scrollable ? "group" : nothing}
            aria-label=${this._scrollable ? logLabel : nothing}
            tabindex=${this._scrollable ? "0" : nothing}
          >
            <slot @slotchange=${this._onMessagesSlotChange}></slot>
          </div>
        </div>
        <div class="jump-spot">
          ${when(
            this._showJump,
            () => html`
              <vu-button
                part="jump"
                size="sm"
                variant="solid"
                color="default"
                radius="full"
                label=${jump}
                @click=${this._jump}
              >
                <vu-icon icon=${ICONS.arrowDown}></vu-icon>
              </vu-button>
            `,
          )}
        </div>
        <div part="composer">
          <slot name="composer"></slot>
        </div>
        <div part="footer">
          <slot name="footer"></slot>
        </div>
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "vu-chat": VuChat;
  }
}
