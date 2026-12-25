import { html, LitElement } from "lit";
import { localized } from "@lit/localize";
import { customElement, property } from "lit/decorators.js";
import { when } from "lit/directives/when.js";
import { VuButton } from "../button/button.js";
import { VuChat } from "../chat/chat.js";
import { VuIcon } from "../icon/icon.js";
import { ICONS } from "../internals/icon.js";
import { msg } from "../internals/utils/localize.js";
import { hasLightChildrenInSlot } from "../internals/utils/slot.js";
import { defaultTruePresenceConverter } from "../internals/utils/boolean-attribute.js";
import type { VuChatSize } from "../internals/ai/chat-types.js";
import { aiChatStyles } from "./ai-chat.style.js";
import { withComponentPresets } from "../internals/controllers/preset-controller.js";
import { SlotPresenceController } from "../internals/controllers/slot-presence.js";

export type { VuChatLoadOlderDetail, VuChatSize } from "./ai-chat.types.js";

/**
 * @element vu-ai-chat
 *
 * @summary An AI chat component with stop, regenerate, and prompt regions.
 *
 * @status experimental
 * @since 0.1.0
 *
 * @documentation https://velkinui.com/docs/components/ai-chat
 * @dependency vu-chat
 * @dependency vu-button
 * @dependency vu-icon
 *
 * @slot header - Forwarded to vu-chat header.
 * @slot empty - Forwarded empty state (welcome / prompts).
 * @slot suggestions - Suggestion chips under the toolbar.
 * @slot composer - Forwarded composer slot.
 * @slot footer - Forwarded footer slot.
 * @slot - Messages forwarded into vu-chat.
 *
 * @property {VuChatSize} size - Chrome density.
 * @property {boolean} streaming - Shows stop control while generation is active.
 * @property {boolean} autoscroll - Forwarded to vu-chat.
 * @property {boolean} virtualize - Forwarded to vu-chat; windows a large slotted log.
 * @property {boolean} hideLoadOlder - Forwarded to vu-chat; hides the load-older control. Default: `false`.
 * @property {string} ariaLabel - Accessible name for the assistant thread.
 * @property {string} stopLabel - Stop button label override.
 * @property {string} regenerateLabel - Regenerate button label override.
 *
 * @fires {CustomEvent<Record<string, never>>} vu-stop - User requested stop generation.
 * @fires {CustomEvent<Record<string, never>>} vu-regenerate - User requested regenerate.
 * @fires {CustomEvent<VuChatLoadOlderDetail>} vu-load-older - User requested older history.
 *
 * @csspart base - Outer wrapper.
 * @csspart toolbar - Stop / regenerate toolbar.
 * @csspart stop - Stop button.
 * @csspart regenerate - Regenerate button.
 * @csspart suggestions - Suggestions row.
 *
 * @cssproperty --chat-surface-radius - Shell corner radius. Default: `var(--vu-radius-surface)`.
 */
@customElement("vu-ai-chat")
@localized()
@withComponentPresets
export class VuAiChat extends LitElement {
  /* Marks filled slots on the host so empty regions hide in every engine. */
  private readonly slotPresence = new SlotPresenceController(this);
  static override styles = aiChatStyles;

  static dependencies: Record<string, CustomElementConstructor> = {
    "vu-chat": VuChat,
    "vu-button": VuButton,
    "vu-icon": VuIcon,
  };

  /** Chrome density. */
  @property({ type: String, reflect: true })
  size: VuChatSize = "md";

  /** Shows stop control while generation is active. */
  @property({ type: Boolean, reflect: true })
  streaming = false;

  /** Forwarded to vu-chat. */
  @property({ type: Boolean, converter: defaultTruePresenceConverter })
  autoscroll = true;

  /** Forwarded to vu-chat; windows a large slotted log. */
  @property({ type: Boolean, reflect: true })
  virtualize = false;

  /** Forwarded to vu-chat; hides the load-older control. */
  @property({ type: Boolean, reflect: true })
  hideLoadOlder = false;

  /** Accessible name for the assistant thread. */
  @property({ type: String })
  override ariaLabel = "";

  /** Stop button label override. */
  @property({ type: String })
  stopLabel = "";

  /** Regenerate button label override. */
  @property({ type: String })
  regenerateLabel = "";

  private get _hasHeader(): boolean {
    return hasLightChildrenInSlot(this, "header");
  }

  private get _hasComposer(): boolean {
    return hasLightChildrenInSlot(this, "composer");
  }

  private get _hasFooter(): boolean {
    return hasLightChildrenInSlot(this, "footer");
  }

  /** The relay slots below exist only while filled, so a region added or removed later needs a render. */
  static override get observedAttributes(): string[] {
    return [...super.observedAttributes, "data-vu-slots"];
  }

  override attributeChangedCallback(name: string, old: string | null, value: string | null): void {
    super.attributeChangedCallback(name, old, value);
    if (name === "data-vu-slots" && old !== value) this.requestUpdate();
  }

  private _stop(): void {
    this.dispatchEvent(new CustomEvent("vu-stop", { bubbles: true, composed: true, detail: {} }));
  }

  private _regenerate(): void {
    this.dispatchEvent(
      new CustomEvent("vu-regenerate", {
        bubbles: true,
        composed: true,
        detail: {},
      }),
    );
  }

  override render() {
    const stop =
      this.stopLabel.trim() ||
      msg("Stop Generating", { desc: "Stop the AI reply from the composer." });
    const regen =
      this.regenerateLabel.trim() ||
      msg("Regenerate", { desc: "Regenerate the last AI response." });
    const label =
      this.ariaLabel.trim() || msg("AI chat", { desc: "Accessible name for the AI chat thread." });

    return html`
      <div part="base">
        <div part="toolbar">
          ${when(
            this.streaming,
            () => html`
              <vu-button part="stop" size=${this.size} variant="soft" @click=${this._stop}>
                <vu-icon slot="start" icon=${ICONS.stop}></vu-icon>
                ${stop}
              </vu-button>
            `,
            () => html`
              <vu-button
                part="regenerate"
                size=${this.size}
                variant="ghost"
                @click=${this._regenerate}
              >
                <vu-icon slot="start" icon=${ICONS.reset}></vu-icon>
                ${regen}
              </vu-button>
            `,
          )}
        </div>
        <div part="suggestions">
          <slot name="suggestions"></slot>
        </div>
        <vu-chat
          .size=${this.size}
          .autoscroll=${this.autoscroll}
          .busy=${this.streaming}
          .virtualize=${this.virtualize}
          .hideLoadOlder=${this.hideLoadOlder}
          .ariaLabel=${label}
        >
          ${when(this._hasHeader, () => html`<slot name="header" slot="header"></slot>`)}
          <slot name="empty" slot="empty"></slot>
          <slot></slot>
          ${when(this._hasComposer, () => html`<slot name="composer" slot="composer"></slot>`)}
          ${when(this._hasFooter, () => html`<slot name="footer" slot="footer"></slot>`)}
        </vu-chat>
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "vu-ai-chat": VuAiChat;
  }
}
