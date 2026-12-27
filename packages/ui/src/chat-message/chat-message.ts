import { html, LitElement, nothing } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import { classMap } from "lit/directives/class-map.js";
import { when } from "lit/directives/when.js";
import { localized } from "@lit/localize";
import { VuAvatar } from "../avatar/avatar.js";
import { VuSkeleton } from "../skeleton/skeleton.js";
import { VuButton } from "../button/button.js";
import { msg } from "../internals/utils/localize.js";
import { hasLightChildrenInSlot, lightChildNodes } from "../internals/utils/slot.js";
import { isComposingKey } from "../internals/utils/composition.js";
import { canUseRaf } from "../internals/utils/env.js";
import type {
  VuChatMessageFrom,
  VuChatMessageStatus,
  VuChatSize,
} from "../internals/ai/chat-types.js";
import { clearTyping, isTyping, leaveTyping } from "../internals/ai/typing-leave.js";
import { chatMessageStyles } from "./chat-message.style.js";
import { withComponentPresets } from "../internals/controllers/preset-controller.js";
import { SlotPresenceController } from "../internals/controllers/slot-presence.js";
import { ElementWidthController } from "../internals/controllers/element-width.js";

export type { VuChatMessageFrom, VuChatMessageStatus, VuChatSize } from "./chat-message.types.js";

/** Below this width (px) the avatar would squeeze the text into a few letters per line. */
const NARROW_WIDTH = 192;

/** Readable text of a body node; components that render a `content` property have no light text. */
function bodyText(node: Node): string {
  if (node.nodeType === Node.TEXT_NODE) return node.textContent ?? "";
  if (node.nodeType !== Node.ELEMENT_NODE) return "";
  const { content } = node as Element & { content?: unknown };
  if (typeof content === "string" && content.trim()) return content;
  return lightChildNodes(node as Element)
    .map(bodyText)
    .join("");
}

/**
 * @element vu-chat-message
 *
 * @summary A chat message component with role alignment, avatar, and body.
 *
 * @status stable
 * @since 0.1.0
 *
 * @documentation https://velkinui.com/docs/components/chat-message
 * @dependency vu-avatar
 * @dependency vu-skeleton
 *
 * @slot avatar - Leading avatar; falls back to vu-avatar from `name`.
 * @slot header - Custom header above the bubble.
 * @slot quote - Quoted / reply preview above the body.
 * @slot actions - Action row under the body.
 * @slot footer - Footer meta under actions.
 * @slot - Body content when `content` is empty.
 *
 * @property {VuChatMessageFrom} from - Author role (`user` aligns end). Default: `"user"`.
 * @property {string} name - Author display name.
 * @property {string} timestamp - Display timestamp string.
 * @property {VuChatMessageStatus} status - Delivery or stream status. Default: `"sent"`.
 * @property {boolean} loading - Skeleton body chrome. Default: `false`.
 * @property {boolean} streaming - Actively streaming. Default: `false`.
 * @property {boolean} editing - Edit in place: the body becomes a text field with Cancel / Send (Enter sends, Shift+Enter adds a line, Escape cancels). Default: `false`.
 * @property {string} duration - How long the response took, shown beside the time, e.g. "4.2s".
 * @fires {CustomEvent<{ value: string }>} vu-edit-submit - The edited text was sent (editing ends).
 * @fires {CustomEvent<void>} vu-edit-cancel - Editing was cancelled.
 * @csspart edit - The edit field.
 * @property {VuChatSize} size - Padding and type scale. Default: `"md"`.
 * @property {string} content - Plain body text when the default slot is empty.
 *
 * @csspart base - Outer flex row.
 * @csspart avatar - Avatar wrapper.
 * @csspart stack - Column for header/body/actions.
 * @csspart header - Name / custom header.
 * @csspart meta - Timestamp / status meta.
 * @csspart status - Localized delivery status text (omitted while `status` is `sent`).
 * @csspart quote - Quote region.
 * @csspart body - Bubble surface.
 * @csspart actions - Actions row.
 * @csspart footer - Footer row.
 *
 * @cssproperty --chat-msg-radius - Bubble corner radius. Default: `var(--vu-radius-xl)`.
 */
@customElement("vu-chat-message")
@localized()
@withComponentPresets
export class VuChatMessage extends LitElement {
  /* Marks filled slots on the host so empty regions hide in every engine. */
  private readonly slotPresence = new SlotPresenceController(this);
  private readonly _widthObserver = new ElementWidthController(this, (width) =>
    this._onWidth(width),
  );
  static override styles = chatMessageStyles;

  static dependencies: Record<string, CustomElementConstructor> = {
    "vu-avatar": VuAvatar,
    "vu-skeleton": VuSkeleton,
    "vu-button": VuButton,
  };

  /** Author role (`user` aligns end). */
  @property({ type: String, reflect: true })
  from: VuChatMessageFrom = "user";

  /** Author display name. */
  @property({ type: String })
  name = "";

  /** Display timestamp string. */
  @property({ type: String })
  timestamp = "";

  /** Delivery or stream status. */
  @property({ type: String, reflect: true })
  status: VuChatMessageStatus = "sent";

  /** Skeleton body chrome. */
  @property({ type: Boolean, reflect: true })
  loading = false;

  /** Actively streaming. */
  @property({ type: Boolean, reflect: true })
  streaming = false;

  /** Editing affordance. */
  @property({ type: Boolean, reflect: true })
  editing = false;

  /** Response time. */
  @property({ type: String })
  duration = "";

  @state() private _draft = "";
  /** Too narrow for an avatar column beside the text. */
  @state() private _narrow = false;

  /** Padding and type scale. */
  @property({ type: String, reflect: true })
  size: VuChatSize = "md";

  /** Plain body text when the default slot is empty. */
  @property({ type: String })
  content = "";

  /** Localized copy for the non-default delivery states; `sent` shows no status text. */
  private get _statusText(): string {
    switch (this.status) {
      case "pending":
        return msg("Sending", { desc: "Chat message is still being delivered." });
      case "error":
        return msg("Failed", {
          id: "nu.chat-message.status-failed",
          desc: "Chat message failed to send.",
        });
      case "streaming":
        return msg("Streaming", { desc: "Assistant reply is still streaming in." });
      case "stopped":
        return msg("Stopped", { desc: "Agent plan status: stopped." });
      default:
        return "";
    }
  }

  protected override willUpdate(changed: Map<PropertyKey, unknown>): void {
    if (changed.has("editing") && this.editing) {
      this._draft = this.content || this._slottedText();
    }
  }

  /** Text of the default slot; named regions (footer, actions, …) are not part of the message. */
  private _slottedText(): string {
    return lightChildNodes(this)
      .filter((n) => n.nodeType !== Node.ELEMENT_NODE || !(n as Element).getAttribute("slot"))
      .map(bodyText)
      .join("")
      .trim();
  }

  private _width = 0;

  private _onWidth(width: number): void {
    this._width = width;
    if (!canUseRaf()) return;
    /* Next frame: resizing inside the observer callback raises a ResizeObserver loop error. */
    requestAnimationFrame(() => {
      this._narrow = this._width > 0 && this._width < NARROW_WIDTH;
    });
  }

  protected override updated(changed: Map<PropertyKey, unknown>): void {
    if (changed.has("editing") && this.editing) {
      const field = this.renderRoot.querySelector<HTMLTextAreaElement>('[part="edit"]');
      field?.focus();
      field?.setSelectionRange(field.value.length, field.value.length);
    }
  }

  private _finishEdit(send: boolean) {
    const value = this._draft.trim();
    if (send && !value) return;
    this.editing = false;
    this.dispatchEvent(
      send
        ? new CustomEvent<{ value: string }>("vu-edit-submit", {
            detail: { value },
            bubbles: true,
            composed: true,
          })
        : new CustomEvent("vu-edit-cancel", { bubbles: true, composed: true }),
    );
  }

  private _renderEditor() {
    return html`<div class="editor">
      <textarea
        part="edit"
        rows="3"
        aria-label=${msg("Edit message", { desc: "Inline message edit field." })}
        .value=${this._draft}
        @input=${(e: Event) => (this._draft = (e.target as HTMLTextAreaElement).value)}
        @keydown=${(e: KeyboardEvent) => {
          if (isComposingKey(e)) return;
          if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            this._finishEdit(true);
          } else if (e.key === "Escape") {
            e.preventDefault();
            this._finishEdit(false);
          }
        }}
      ></textarea>
      <div class="edit-actions">
        <vu-button size="sm" variant="ghost" @click=${() => this._finishEdit(false)}
          >${msg("Cancel", { desc: "Cancel action on mobile date picker sheet." })}</vu-button
        >
        <vu-button
          size="sm"
          color="primary"
          ?disabled=${!this._draft.trim()}
          @click=${() => this._finishEdit(true)}
          >${msg("Send", { desc: "Send plan feedback." })}</vu-button
        >
      </div>
    </div>`;
  }

  /** Typing dots that stand in for the reply until its first words are here. */
  private _typing: HTMLElement | undefined;

  private _onBodySlotChange = (e: Event): void => {
    this.requestUpdate();
    const slot = e.currentTarget as HTMLSlotElement;
    const before = this._typing;
    this._typing = slot.assignedElements({ flatten: true }).find(isTyping);
    const body = slot.closest<HTMLElement>('[part="body"]');
    const reply = this.content.trim() || hasLightChildrenInSlot(this);
    if (before && !this._typing && body && reply) leaveTyping(before, body);
  };

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    clearTyping(this.renderRoot?.querySelector('[part="body"]'));
  }

  override render() {
    return html`
      <div
        part="base"
        class=${classMap({
          user: this.from === "user",
          assistant: this.from === "assistant",
          system: this.from === "system",
          narrow: this._narrow,
        })}
      >
        <div part="avatar" class=${classMap({ "has-fallback": Boolean(this.name.trim()) })}>
          <slot name="avatar">
            ${when(
              this.name.trim(),
              () => html`<vu-avatar name=${this.name} size="sm"></vu-avatar>`,
            )}
          </slot>
        </div>
        <div part="stack">
          <div
            part="header"
            class=${classMap({
              "has-text":
                Boolean(this.name.trim()) ||
                Boolean(this.timestamp.trim()) ||
                this.status !== "sent",
            })}
          >
            <slot name="header">
              ${when(this.name.trim(), () => html`<span>${this.name}</span>`)}
            </slot>
            ${when(
              this.timestamp.trim() || this.duration.trim() || this.status !== "sent",
              () => html`
                <div part="meta">
                  ${when(this.timestamp.trim(), () => html`<time>${this.timestamp}</time>`)}
                  ${when(this.duration.trim(), () => html`<span part="duration">${this.duration}</span>`)}
                  ${when(
                    this.status !== "sent",
                    () => html`<span part="status">${this._statusText}</span>`,
                  )}
                </div>
              `,
            )}
          </div>
          <div part="quote">
            <slot name="quote"></slot>
          </div>
          <div
            part="body"
            class=${classMap({
              /* CSS :has() cannot see plain text nodes, so slotted text is detected here. */
              "has-text":
                Boolean(this.content.trim()) ||
                this.loading ||
                this.editing ||
                hasLightChildrenInSlot(this),
            })}
          >
            ${
              this.editing
                ? this._renderEditor()
                : when(
                    this.loading,
                    () => html`<vu-skeleton variant="text" width="12rem"></vu-skeleton>`,
                    () => html`
                      <slot @slotchange=${this._onBodySlotChange}>${this.content || nothing}</slot>
                    `,
                  )
            }
          </div>
          <div part="actions">
            <slot name="actions"></slot>
          </div>
          <div part="footer">
            <slot name="footer"></slot>
          </div>
        </div>
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "vu-chat-message": VuChatMessage;
  }
}
