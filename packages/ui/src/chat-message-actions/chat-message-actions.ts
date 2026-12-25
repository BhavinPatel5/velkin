import { html, LitElement, nothing } from "lit";
import { localized } from "@lit/localize";
import { customElement, property, state } from "lit/decorators.js";
import { VuButton } from "../button/button.js";
import { VuIcon } from "../icon/icon.js";
import { ICONS } from "../internals/icon.js";
import { msg } from "../internals/utils/localize.js";
import { copyText } from "../internals/ai/copy-text.js";
import type {
  VuChatFeedbackDetail,
  VuChatFeedbackKind,
  VuChatSize,
} from "../internals/ai/chat-types.js";
import { chatMessageActionsStyles } from "./chat-message-actions.style.js";
import { withComponentPresets } from "../internals/controllers/preset-controller.js";

export type {
  VuChatFeedbackDetail,
  VuChatFeedbackKind,
  VuChatSize,
} from "./chat-message-actions.types.js";
/**
 * @element vu-chat-message-actions
 * @summary A chat message actions component: copy, edit, like / dislike and retry, in the order given.
 * @status experimental
 * @since 0.1.0
 * @documentation https://velkinui.com/docs/components/chat-message-actions
 * @dependency vu-button
 * @dependency vu-icon
 * @slot - Extra trailing actions.
 * @property {VuChatSize} size - Action density.
 * @property {VuChatFeedbackKind[]} actions - Which actions show, in order (`copy`, `edit`, `like`, `dislike`, `retry`). Default: `["copy", "like", "dislike", "retry"]`.
 * @property {string} editDisabledReason - When set, Edit is disabled and this explains why (tooltip and name).
 * @property {string} copyValue - Text copied on copy action.
 * @property {string} copyLabel - Copy accessible name override.
 * @property {string} likeLabel - Like accessible name override.
 * @property {string} dislikeLabel - Dislike accessible name override.
 * @property {string} retryLabel - Retry accessible name override.
 * @fires {CustomEvent<VuChatFeedbackDetail>} vu-feedback - An action was chosen; for `copy`, `detail.ok` says whether the text reached the clipboard.
 * @csspart base - Actions row.
 * @csspart copy - Copy button.
 * @csspart like - Like button.
 * @csspart dislike - Dislike button.
 * @csspart retry - Retry button.
 * @csspart edit - Edit button.
 */
@customElement("vu-chat-message-actions")
@localized()
@withComponentPresets
export class VuChatMessageActions extends LitElement {
  static override styles = chatMessageActionsStyles;
  static dependencies = { "vu-button": VuButton, "vu-icon": VuIcon };
  /** Action density. */
  @property({ type: String, reflect: true }) size: VuChatSize = "sm";
  /** Which actions show, in order. */
  @property({ attribute: false }) actions: VuChatFeedbackKind[] = [
    "copy",
    "like",
    "dislike",
    "retry",
  ];
  /** Disables Edit with this reason. */
  @property({ type: String }) editDisabledReason = "";
  /** Text copied on copy action. */
  @property({ type: String }) copyValue = "";
  /** Copy accessible name override. */
  @property({ type: String }) copyLabel = "";
  /** Like accessible name override. */
  @property({ type: String }) likeLabel = "";
  /** Dislike accessible name override. */
  @property({ type: String }) dislikeLabel = "";
  /** Retry accessible name override. */
  @property({ type: String }) retryLabel = "";

  @state() private _copied = false;
  private _copiedTimer: ReturnType<typeof setTimeout> | undefined;

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    clearTimeout(this._copiedTimer);
  }

  private async _copy() {
    const value = this.copyValue;
    /* Without `copyValue` the app does the copying, so nothing is claimed here. */
    const ok = value ? await copyText(value) : false;
    /* A check replaces the copy icon briefly, and "Copied" is announced. */
    clearTimeout(this._copiedTimer);
    this._copied = ok;
    if (ok) this._copiedTimer = setTimeout(() => (this._copied = false), 1600);
    this._emit("copy", ok);
  }

  private _emit(kind: VuChatFeedbackKind, ok?: boolean) {
    const detail: VuChatFeedbackDetail = { kind, value: this.copyValue || undefined };
    if (ok !== undefined) detail.ok = ok;
    this.dispatchEvent(
      new CustomEvent<VuChatFeedbackDetail>("vu-feedback", {
        detail,
        bubbles: true,
        composed: true,
      }),
    );
  }

  override render() {
    const copy = this.copyLabel.trim() || msg("Copy", { desc: "Copy chat message." });
    const like = this.likeLabel.trim() || msg("Like", { desc: "Like chat message." });
    const dislike = this.dislikeLabel.trim() || msg("Dislike", { desc: "Dislike chat message." });
    const retry = this.retryLabel.trim() || msg("Retry", { desc: "Retry chat message." });
    const edit = msg("Edit", { desc: "Edit the plan steps." });
    const button = (kind: VuChatFeedbackKind) => {
      switch (kind) {
        case "copy":
          return html`<vu-button
            part="copy"
            size=${this.size}
            variant="ghost"
            label=${this._copied ? msg("Copied", { desc: "Code was copied to the clipboard." }) : copy}
            @click=${this._copy}
            ><vu-icon icon=${this._copied ? ICONS.check : ICONS.copy}></vu-icon
          ></vu-button>`;
        case "edit": {
          const reason = this.editDisabledReason.trim();
          return html`<vu-button
            part="edit"
            size=${this.size}
            variant="ghost"
            label=${reason || edit}
            title=${reason || edit}
            ?disabled=${!!reason}
            @click=${() => this._emit("edit")}
            ><vu-icon icon=${ICONS.edit}></vu-icon
          ></vu-button>`;
        }
        case "like":
          return html`<vu-button
            part="like"
            size=${this.size}
            variant="ghost"
            label=${like}
            @click=${() => this._emit("like")}
            ><vu-icon icon=${ICONS.thumbUp}></vu-icon
          ></vu-button>`;
        case "dislike":
          return html`<vu-button
            part="dislike"
            size=${this.size}
            variant="ghost"
            label=${dislike}
            @click=${() => this._emit("dislike")}
            ><vu-icon icon=${ICONS.thumbDown}></vu-icon
          ></vu-button>`;
        case "retry":
          return html`<vu-button
            part="retry"
            size=${this.size}
            variant="ghost"
            label=${retry}
            @click=${() => this._emit("retry")}
            ><vu-icon icon=${ICONS.reset}></vu-icon
          ></vu-button>`;
        default:
          return nothing;
      }
    };
    return html`
      <div part="base">
        ${this.actions.map(button)}
        <slot></slot>
        <span class="visually-hidden" role="status"
          >${this._copied ? msg("Copied", { desc: "Code was copied to the clipboard." }) : ""}</span
        >
      </div>
    `;
  }
}
declare global {
  interface HTMLElementTagNameMap {
    "vu-chat-message-actions": VuChatMessageActions;
  }
}
