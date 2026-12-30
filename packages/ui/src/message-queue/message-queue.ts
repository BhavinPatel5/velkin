import { html, LitElement, nothing, type PropertyValues } from "lit";
import { localized } from "@lit/localize";
import { customElement, property, state } from "lit/decorators.js";
import { repeat } from "lit/directives/repeat.js";
import { VuIcon } from "../icon/icon.js";
import { ICONS } from "../internals/icon.js";
import { msg, str } from "../internals/utils/localize.js";
import { isComposingKey } from "../internals/utils/composition.js";
import type {
  VuQueueEditDetail,
  VuQueueItemDetail,
  VuQueuedMessage,
} from "./message-queue.types.js";
import { isExpressiveMotion } from "../internals/utils/motion.js";
import { captureRows } from "../internals/utils/row-glide.js";
import { captureSent } from "./internals/queue-send.js";
import { messageQueueStyles } from "./message-queue.style.js";
import { withComponentPresets } from "../internals/controllers/preset-controller.js";

export type {
  VuQueueEditDetail,
  VuQueueItemDetail,
  VuQueuedMessage,
} from "./message-queue.types.js";

/**
 * @element vu-message-queue
 * @summary A list of follow-up messages queued while the agent is busy, sent in order when it finishes.
 * @status stable
 * @since 0.1.0
 * @documentation https://velkinui.com/docs/components/message-queue
 * @dependency vu-icon
 * @property {VuQueuedMessage[]} items - Queued messages in send order.
 * @property {boolean} paused - Sending is paused; messages stay queued until resumed. Default: `false`.
 * @fires {CustomEvent<{ paused: boolean }>} vu-pause-change - Pause or Resume was pressed.
 * @fires {CustomEvent<VuQueueEditDetail>} vu-edit - A message was reworded (Enter saves, Escape cancels).
 * @fires {CustomEvent<VuQueueItemDetail>} vu-send-now - Send this message now, interrupting the current turn.
 * @fires {CustomEvent<VuQueueItemDetail>} vu-remove - Remove this message.
 * @csspart base - The list.
 * @csspart item - One message.
 */
@customElement("vu-message-queue")
@localized()
@withComponentPresets
export class VuMessageQueue extends LitElement {
  static override styles = messageQueueStyles;
  static dependencies = { "vu-icon": VuIcon };

  /** Queued messages. */
  @property({ attribute: false }) items: VuQueuedMessage[] = [];
  /** Sending is paused. */
  @property({ type: Boolean, reflect: true }) paused = false;

  /** Pressed "send now" with the pointer; it flies once the app takes it from the queue. */
  private _sending: string | null = null;
  private _play: (() => void)[] = [];

  private _togglePause() {
    this.paused = !this.paused;
    this._emit<{ paused: boolean }>("vu-pause-change", { paused: this.paused });
  }

  @state() private _editing: string | null = null;

  /** The focused element before an update, and the place of its message in the list. */
  private _focused: { el: Element; index: number } | null = null;

  private _rows(): Map<string, HTMLElement> {
    const rows = this.renderRoot.querySelectorAll<HTMLElement>('[part="item"]');
    return new Map([...rows].map((row) => [row.dataset["id"]!, row]));
  }

  private _captureMotion(): void {
    this._play = [captureRows(() => this._rows(), this)];
    const id = this._sending;
    if (id === null || this.items.some((m) => m.id === id)) return;
    this._sending = null;
    const row = this._rows().get(id);
    if (row) this._play.push(captureSent(row, this.shadowRoot!));
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this._sending = null;
    for (const copy of this.renderRoot?.querySelectorAll(".sent") ?? []) copy.remove();
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
    if (changed.has("items") && this.hasUpdated) this._captureMotion();
    this._focused = null;
    const el = changed.has("items") ? this.shadowRoot?.activeElement : null;
    const item = el?.closest('[part="item"]');
    if (!el || !item) return;
    const items = [...this.shadowRoot!.querySelectorAll('[part="item"]')];
    this._focused = { el, index: items.indexOf(item) };
  }

  protected override updated(): void {
    for (const play of this._play.splice(0)) play();
    const focused = this._focused;
    this._focused = null;
    if (!focused || focused.el.isConnected) return;
    /* The message left the queue: go on with the one that took its place. */
    const buttons = this.renderRoot.querySelectorAll<HTMLElement>(".edit-btn");
    const next = buttons[Math.min(focused.index, buttons.length - 1)];
    if (next) next.focus();
    else this._holdFocus();
  }

  /** The queue is empty and shows nothing: keep the place in the page, so that Tab goes on here. */
  private _holdFocus(): void {
    if (this.hasAttribute("tabindex")) return;
    this.tabIndex = -1;
    this.addEventListener("blur", () => this.removeAttribute("tabindex"), { once: true });
    this.focus({ preventScroll: true });
  }

  private _emit<T>(type: string, detail: T) {
    this.dispatchEvent(new CustomEvent<T>(type, { detail, bubbles: true, composed: true }));
  }

  private async _edit(id: string) {
    this._editing = id;
    await this.updateComplete;
    const input = this.renderRoot.querySelector<HTMLInputElement>(".edit");
    input?.focus();
    input?.select();
  }

  private _finish(item: VuQueuedMessage, save: boolean, input: HTMLInputElement) {
    const text = input.value.trim();
    this._editing = null;
    if (save && text && text !== item.text) {
      /* A copy: the item belongs to the app and may be frozen. */
      this.items = this.items.map((m) => (m.id === item.id ? { ...m, text } : m));
      this._emit<VuQueueEditDetail>("vu-edit", { id: item.id, text });
    }
  }

  private async _focusEditButton(item: VuQueuedMessage) {
    await this.updateComplete;
    this.renderRoot
      .querySelector<HTMLElement>(`[data-id="${CSS.escape(item.id)}"] .edit-btn`)
      ?.focus();
  }

  private _sendNow(id: string, e: MouseEvent) {
    this._sending = e.detail && isExpressiveMotion(this) ? id : null;
    this._emit<VuQueueItemDetail>("vu-send-now", { id });
  }

  private _remove(id: string) {
    this._sending = null;
    this._emit<VuQueueItemDetail>("vu-remove", { id });
  }

  private _button(cls: string, icon: string, name: string, onClick: (e: MouseEvent) => void) {
    return html`<button
      type="button"
      class="btn ${cls}"
      aria-label=${name}
      title=${name}
      @click=${onClick}
    >
      <vu-icon icon=${icon} aria-hidden="true"></vu-icon>
    </button>`;
  }

  override render() {
    const pause = msg("Pause", { desc: "Accessible name for the video pause control." });
    const resume = msg("Resume", { desc: "Resume sending queued messages." });
    if (!this.items.length) return nothing;
    const count = this.items.length;
    return html`
      <section
        part="base"
        aria-label=${
          count === 1
            ? msg("1 queued message", { desc: "Queue name." })
            : msg(str`${count} queued messages`, { desc: "Queue name." })
        }
      >
        <div class="head">
          <span class="count"
            >${
              count === 1
                ? msg("1 queued message", { desc: "Queue name." })
                : msg(str`${count} queued messages`, { desc: "Queue name." })
            }${
              this.paused
                ? html` · ${msg("Paused", { desc: "Message queue is paused." })}`
                : nothing
            }</span
          >
          <button
            type="button"
            class="pause"
            aria-pressed=${this.paused ? "true" : "false"}
            data-other=${this.paused ? pause : resume}
            @click=${this._togglePause}
          >
            ${this.paused ? resume : pause}
          </button>
        </div>
        <ol>
          ${repeat(
            this.items,
            (m) => m.id,
            (m, i) => {
              const n = i + 1;
              return html`<li part="item" data-id=${m.id}>
                <vu-icon class="lead" icon=${ICONS.clock} aria-hidden="true"></vu-icon>
                ${
                  this._editing === m.id
                    ? html`<input
                        class="edit"
                        type="text"
                        aria-label=${msg(str`Edit queued message ${n}`, { desc: "Queued message field." })}
                        .value=${m.text}
                        @keydown=${(e: KeyboardEvent) => {
                          if (isComposingKey(e) || (e.key !== "Enter" && e.key !== "Escape"))
                            return;
                          e.preventDefault();
                          this._finish(m, e.key === "Enter", e.target as HTMLInputElement);
                          void this._focusEditButton(m);
                        }}
                        @blur=${(e: FocusEvent) => {
                          /* Focus already went where the user clicked or tabbed: leave it there. */
                          if (this._editing === m.id)
                            this._finish(m, true, e.target as HTMLInputElement);
                        }}
                      />`
                    : html`<span class="text">${m.text}</span>
                        <span class="tools">
                          ${this._button("edit-btn", ICONS.edit, msg(str`Edit queued message ${n}`, { desc: "Queued message field." }), () => this._edit(m.id))}
                          ${this._button("send", ICONS.arrowUp, msg(str`Send Message ${n} Now`, { desc: "Send a queued message now." }), (e) => this._sendNow(m.id, e))}
                          ${this._button("remove", ICONS.close, msg(str`Remove Queued Message ${n}`, { desc: "Remove a queued message." }), () => this._remove(m.id))}
                        </span>`
                }
              </li>`;
            },
          )}
        </ol>
      </section>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "vu-message-queue": VuMessageQueue;
  }
}
