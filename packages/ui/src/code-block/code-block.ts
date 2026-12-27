import { html, LitElement, nothing } from "lit";
import { localized } from "@lit/localize";
import { customElement, property, state } from "lit/decorators.js";
import { VuButton } from "../button/button.js";
import { VuIcon } from "../icon/icon.js";
import { ICONS } from "../internals/icon.js";
import { msg } from "../internals/utils/localize.js";
import { renderCodeLines, tokenizeCode } from "../internals/ai/code-highlight.js";
import { copyText } from "../internals/ai/copy-text.js";
import type { VuChatFeedbackDetail, VuChatSize } from "../internals/ai/chat-types.js";
import type { VuCodeActionDetail } from "./code-block.types.js";
import { codeBlockStyles } from "./code-block.style.js";
import { withComponentPresets } from "../internals/controllers/preset-controller.js";

export type { VuChatFeedbackDetail, VuChatSize, VuCodeActionDetail } from "./code-block.types.js";

/** How long the copy button shows its check after copying. */
const COPIED_MS = 1600;

/**
 * @element vu-code-block
 * @summary A code block component with syntax colours, line numbers, and code actions.
 * @status stable
 * @since 0.1.0
 * @documentation https://velkinui.com/docs/components/code-block
 * @dependency vu-button
 * @dependency vu-icon
 * @slot - Source text when `code` is empty (plain text).
 * @slot actions - Extra header actions, after the built-in ones.
 * @property {string} code - Source code text.
 * @property {string} language - Language id for colours and the header label (`ts`, `json`, `css`, `html`, `bash`, …).
 * @property {string} filename - File path shown in the header (also sent with `vu-apply` / `vu-insert`).
 * @property {boolean} lineNumbers - Shows the line-number gutter. Default: `false`.
 * @property {boolean} plain - No surface, edge or corners: for code shown inside an editor pane. Default: `false`.
 * @property {boolean} wrap - Wraps long lines instead of scrolling; the header has a toggle. Default: `false`.
 * @property {boolean} showInsert - Shows Insert (fires `vu-insert`). Default: `false`.
 * @property {boolean} showApply - Shows Apply (fires `vu-apply`). Default: `false`.
 * @property {VuChatSize} size - Padding and type scale. Default: `"md"`.
 * @property {string} copyLabel - Copy button accessible name override.
 * @fires {CustomEvent<VuChatFeedbackDetail>} vu-feedback - The copy action ran; `ok` is false when the clipboard refused.
 * @fires {CustomEvent<VuCodeActionDetail>} vu-insert - Insert the code at the cursor.
 * @fires {CustomEvent<VuCodeActionDetail>} vu-apply - Apply the code to `filename`.
 * @csspart base - Outer surface.
 * @csspart header - Header row.
 * @csspart filename - File path.
 * @csspart language - Language label.
 * @csspart actions - Header actions.
 * @csspart wrap - Wrap toggle.
 * @csspart copy - Copy button.
 * @csspart insert - Insert button.
 * @csspart apply - Apply button.
 * @csspart pre - Scroll container.
 * @csspart code - Code element.
 */
@customElement("vu-code-block")
@localized()
@withComponentPresets
export class VuCodeBlock extends LitElement {
  static override styles = codeBlockStyles;
  static dependencies = { "vu-button": VuButton, "vu-icon": VuIcon };

  /** Source code text. */
  @property({ type: String }) code = "";
  /** Language id for colours and the header label. */
  @property({ type: String }) language = "";
  /** File path shown in the header. */
  @property({ type: String }) filename = "";
  /** Shows the line-number gutter. */
  @property({ type: Boolean, reflect: true }) lineNumbers = false;
  /** No surface, edge or corners (inside an editor pane). */
  @property({ type: Boolean, reflect: true }) plain = false;
  /** Wraps long lines instead of scrolling. */
  @property({ type: Boolean, reflect: true }) wrap = false;
  /** Shows Insert. */
  @property({ type: Boolean }) showInsert = false;
  /** Shows Apply. */
  @property({ type: Boolean }) showApply = false;
  /** Padding and type scale. */
  @property({ type: String, reflect: true }) size: VuChatSize = "md";
  /** Copy button accessible name override. */
  @property({ type: String }) copyLabel = "";

  @state() private _slotText = "";
  @state() private _copied = false;
  private _copiedTimer = 0;

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    clearTimeout(this._copiedTimer);
  }

  private get _text(): string {
    return this.code || this._slotText;
  }

  private _onSlot = (e: Event) => {
    this._slotText = (e.target as HTMLSlotElement)
      .assignedNodes({ flatten: true })
      .map((n) => n.textContent ?? "")
      .join("")
      .replace(/^\n+|\s+$/g, "");
  };

  private async _copy() {
    const text = this._text;
    const ok = await copyText(text);
    clearTimeout(this._copiedTimer);
    this._copied = ok;
    if (ok) this._copiedTimer = window.setTimeout(() => (this._copied = false), COPIED_MS);
    /* The event also fires after a refusal, so the app can fall back. */
    this.dispatchEvent(
      new CustomEvent<VuChatFeedbackDetail>("vu-feedback", {
        detail: { kind: "copy", value: text || undefined, ok },
        bubbles: true,
        composed: true,
      }),
    );
  }

  private _action(type: "vu-insert" | "vu-apply") {
    this.dispatchEvent(
      new CustomEvent<VuCodeActionDetail>(type, {
        detail: { code: this._text, language: this.language, filename: this.filename },
        bubbles: true,
        composed: true,
      }),
    );
  }

  override render() {
    const copyName =
      this.copyLabel.trim() || msg("Copy Code", { desc: "Copy code block to clipboard." });
    const copiedName = msg("Copied", { desc: "Code was copied to the clipboard." });
    const wrapName = msg("Wrap Lines", { desc: "Toggle line wrapping in a code block." });
    const lines = tokenizeCode(this._text, this.language);
    return html`
      <div part="base">
        <div part="header">
          ${
            this.filename
              ? html`<span part="filename" title=${this.filename}
                  ><vu-icon icon=${ICONS.document} aria-hidden="true"></vu-icon
                  ><span class="path"><bdi>${this.filename}</bdi></span></span
                >`
              : nothing
          }
          <span part="language">${this.language || nothing}</span>
          <span part="actions">
            <vu-button
              part="wrap"
              size="sm"
              variant="ghost"
              label=${wrapName}
              .pressed=${this.wrap}
              @click=${() => (this.wrap = !this.wrap)}
              ><span class="action-text"
                >${msg("Wrap", { desc: "Short label for the line-wrap toggle." })}</span
              ></vu-button
            >
            <vu-button
              part="copy"
              size="sm"
              variant="ghost"
              iconOnly
              status=${this._copied ? "success" : "idle"}
              label=${this._copied ? copiedName : copyName}
              title=${this._copied ? copiedName : copyName}
              @click=${this._copy}
            >
              <vu-icon icon=${ICONS.copy}></vu-icon>
            </vu-button>
            ${
              this.showInsert
                ? html`<vu-button
                    part="insert"
                    size="sm"
                    variant="ghost"
                    @click=${() => this._action("vu-insert")}
                    ><span class="action-text"
                      >${msg("Insert", { desc: "Insert code at the cursor." })}</span
                    ></vu-button
                  >`
                : nothing
            }
            ${
              this.showApply
                ? html`<vu-button
                    part="apply"
                    size="sm"
                    variant="soft"
                    color="primary"
                    @click=${() => this._action("vu-apply")}
                    ><span class="action-text strong"
                      >${msg("Apply", { desc: "Apply code to the file." })}</span
                    ></vu-button
                  >`
                : nothing
            }
            <slot name="actions"></slot>
          </span>
        </div>
        <pre part="pre" tabindex="0" aria-label=${this.filename || this.language || nothing}><code
            part="code"
            class="code"
          >${renderCodeLines(lines, { numbers: this.lineNumbers })}</code></pre>
        <slot hidden @slotchange=${this._onSlot}></slot>
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "vu-code-block": VuCodeBlock;
  }
}
