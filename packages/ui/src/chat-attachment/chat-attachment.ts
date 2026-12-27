import { html, LitElement, nothing, svg, type PropertyValues } from "lit";
import { localized } from "@lit/localize";
import { customElement, property, state } from "lit/decorators.js";
import { VuButton } from "../button/button.js";
import { VuIcon } from "../icon/icon.js";
import { ICONS } from "../internals/icon.js";
import { msg, str } from "../internals/utils/localize.js";
import { safeUrl } from "../internals/utils/safe-url.js";
import type { VuChatAttachmentRemoveDetail, VuChatSize } from "../internals/ai/chat-types.js";
import type { VuChatAttachmentStatus } from "./chat-attachment.types.js";
import { chatAttachmentStyles } from "./chat-attachment.style.js";
import { withComponentPresets } from "../internals/controllers/preset-controller.js";
import { RemovalGap } from "../internals/controllers/removal-gap.js";
import { SlotPresenceController } from "../internals/controllers/slot-presence.js";
import { drawMark, renderDrawnMark } from "../internals/styles/drawn-mark.css.js";
import { isExpressiveMotion } from "../internals/utils/motion.js";

export type {
  VuChatAttachmentRemoveDetail,
  VuChatAttachmentStatus,
  VuChatSize,
} from "./chat-attachment.types.js";

/**
 * @element vu-chat-attachment
 * @summary A chat attachment component for files and images in messages.
 * @status stable
 * @since 0.1.0
 * @documentation https://velkinui.com/docs/components/chat-attachment
 * @dependency vu-button
 * @dependency vu-icon
 * @slot preview - Optional preview media (thumbnail).
 * @property {string} name - File name.
 * @property {string} href - Optional download / open URL (the file row becomes a link).
 * @property {string} mime - MIME type hint.
 * @property {string} sizeLabel - Human-readable size label.
 * @property {VuChatAttachmentStatus} status - Upload state: `queued`, `uploading` (progress ring), `failed` (retry); empty once uploaded. Default: `""`.
 * @property {number} progress - Upload progress 0–100 while `uploading`. Default: `0`.
 * @property {boolean} closable - Shows the remove control. Default: `false`.
 * @property {VuChatSize} size - Density. Default: `"md"`.
 * @property {string} removeLabel - Remove accessible name override.
 * @property {string} retryLabel - Retry accessible name override.
 * @fires {CustomEvent<VuChatAttachmentRemoveDetail>} vu-close - Remove requested.
 * @fires {CustomEvent<VuChatAttachmentRemoveDetail>} vu-retry - Retry requested after a failed upload.
 * @csspart base - Outer card.
 * @csspart file - File row (a link when `href` is set).
 * @csspart preview - Preview region.
 * @csspart progress - Upload progress ring.
 * @csspart meta - Meta column.
 * @csspart name - File name.
 * @csspart detail - Size / type / upload status line.
 * @csspart retry - Retry button.
 * @csspart remove - Remove button.
 * @csspart live - Polite announcement region.
 */
@customElement("vu-chat-attachment")
@localized()
@withComponentPresets
export class VuChatAttachment extends LitElement {
  /* Marks filled slots on the host so empty regions hide in every engine. */
  private readonly slotPresence = new SlotPresenceController(this);
  static override styles = chatAttachmentStyles;
  static dependencies = { "vu-button": VuButton, "vu-icon": VuIcon };

  /** File name. */
  @property({ type: String }) name = "";
  /** Optional download / open URL. */
  @property({ type: String }) href = "";
  /** MIME type hint. */
  @property({ type: String }) mime = "";
  /** Human-readable size label. */
  @property({ type: String }) sizeLabel = "";
  /** Upload state. */
  @property({ type: String, reflect: true }) status: VuChatAttachmentStatus = "";
  /** Upload progress 0–100 while `uploading`. */
  @property({ type: Number }) progress = 0;
  /** Shows the remove control. */
  @property({ type: Boolean, reflect: true }) closable = false;
  /** Density. */
  @property({ type: String, reflect: true }) size: VuChatSize = "md";
  /** Remove accessible name override. */
  @property({ type: String }) removeLabel = "";
  /** Retry accessible name override. */
  @property({ type: String }) retryLabel = "";

  @state() private _announcement = "";
  /** Where the ring stood when the upload finished, while it closes into a tick. */
  @state() private _doneFrom: number | null = null;

  private readonly _gap = new RemovalGap(this);

  protected override willUpdate(changed: PropertyValues<this>): void {
    const prev = changed.get("status") as VuChatAttachmentStatus | undefined;
    if (prev === undefined || prev === this.status) return;
    const uploaded = this.status === "" && prev === "uploading";
    this._doneFrom =
      uploaded && isExpressiveMotion(this)
        ? this._pct(changed.get("progress") as number | undefined)
        : null;
    /* One announcement per state change, never per percent. */
    if (this.status === "failed") {
      this._announcement = msg(str`Upload failed: ${this.name}`, {
        desc: "Announced when an attachment fails to upload.",
      });
    } else if (this.status === "" && (prev === "uploading" || prev === "queued")) {
      this._announcement = msg(str`Uploaded ${this.name}`, {
        desc: "Announced when an attachment finished uploading.",
      });
    } else {
      /* A retry: the old result no longer holds, and a second failure has to be a new text. */
      this._announcement = "";
    }
  }

  protected override updated(changed: PropertyValues): void {
    if (this._doneFrom === null || !changed.has("_doneFrom")) return;
    drawMark(this.renderRoot.querySelector(".done")!);
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this._doneFrom = null;
  }

  private _emit(type: "vu-close" | "vu-retry", e: Event) {
    e.preventDefault();
    e.stopPropagation();
    if (type === "vu-close") this._gap.expect();
    this.dispatchEvent(
      new CustomEvent<VuChatAttachmentRemoveDetail>(type, {
        detail: { name: this.name },
        bubbles: true,
        composed: true,
      }),
    );
  }

  private _detail(): string {
    switch (this.status) {
      case "queued":
        return msg("Waiting to upload", { desc: "Attachment queued for upload." });
      case "uploading":
        return msg(str`Uploading… ${Math.round(this._pct())}%`, {
          desc: "Attachment upload progress.",
        });
      case "failed":
        return msg("Upload failed", { desc: "Attachment upload failed." });
      default:
        return [this.sizeLabel, this.mime].filter(Boolean).join(" · ");
    }
  }

  private _pct(progress = this.progress): number {
    return Math.min(Math.max(Number(progress) || 0, 0), 100);
  }

  private _ring(pct: number) {
    return html`<svg class="ring" viewBox="0 0 20 20" aria-hidden="true" focusable="false">
      ${svg`<circle class="track" cx="10" cy="10" r="8.25"></circle>
      <circle class="value" cx="10" cy="10" r="8.25" pathLength="100"
        style="stroke-dashoffset: ${100 - pct}"></circle>`}
    </svg>`;
  }

  /** Lies over the finished tile, which is there from the start, and then uncovers it. */
  private _done(from: number) {
    const end = (e: AnimationEvent) => {
      if (e.animationName === "done-leave") this._doneFrom = null;
    };
    return html`<span class="done" aria-hidden="true" @animationend=${end} @animationcancel=${end}
      >${this._ring(from)}${renderDrawnMark("check", true)}</span
    >`;
  }

  private _lead() {
    if (this.status === "uploading") {
      const pct = this._pct();
      return html`<span
        part="progress"
        role="progressbar"
        aria-label=${msg(str`Uploading ${this.name}`, { desc: "Attachment upload progress name." })}
        aria-valuemin="0"
        aria-valuemax="100"
        aria-valuenow=${Math.round(pct)}
        >${this._ring(pct)}</span
      >`;
    }
    return html`<span part="preview"><slot name="preview"></slot></span>
      <vu-icon
        class="file-fallback"
        icon=${this.status === "failed" ? ICONS.intentDanger : ICONS.document}
        aria-hidden="true"
      ></vu-icon
      >${this._doneFrom === null ? nothing : this._done(this._doneFrom)}`;
  }

  override render() {
    const remove =
      this.removeLabel.trim() ||
      msg(str`Remove ${this.name}`, { desc: "Accessible name for removing a pivot field chip." });
    const retry =
      this.retryLabel.trim() ||
      msg(str`Retry Uploading ${this.name}`, { desc: "Retry a failed attachment upload." });
    const href = this.status ? undefined : safeUrl(this.href);
    const file = html`${this._lead()}
      <span part="meta">
        <span part="name">${this.name}</span>
        ${this._detail() ? html`<span part="detail">${this._detail()}</span>` : nothing}
      </span>`;
    return html`
      <div part="base">
        ${
          href
            ? html`<a part="file" href=${href} rel="noopener noreferrer" target="_blank"
                >${file}</a
              >`
            : html`<span part="file">${file}</span>`
        }
        ${
          this.status === "failed"
            ? html`<vu-button
                part="retry"
                size="sm"
                variant="ghost"
                iconOnly
                label=${retry}
                title=${retry}
                @click=${(e: Event) => this._emit("vu-retry", e)}
                ><vu-icon icon=${ICONS.reset}></vu-icon
              ></vu-button>`
            : nothing
        }
        ${
          this.closable
            ? html`<vu-button
                part="remove"
                size="sm"
                variant="ghost"
                iconOnly
                label=${remove}
                title=${remove}
                @click=${(e: Event) => this._emit("vu-close", e)}
                ><vu-icon icon=${ICONS.close}></vu-icon
              ></vu-button>`
            : nothing
        }
        <span part="live" class="visually-hidden" role="status" aria-live="polite"
          >${this._announcement || nothing}</span
        >
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "vu-chat-attachment": VuChatAttachment;
  }
}
