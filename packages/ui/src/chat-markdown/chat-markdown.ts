import { html, LitElement, nothing, type PropertyValues, type TemplateResult } from "lit";
import { localized } from "@lit/localize";
import { customElement, property, state } from "lit/decorators.js";
import { unsafeHTML } from "lit/directives/unsafe-html.js";
import {
  type ChatMarkdownBlock,
  type ChatMarkdownItem,
  isLooseItem,
  parseChatMarkdown,
  taskLabel,
} from "../internals/ai/chat-markdown.js";
import { returnFocusFrom } from "../internals/utils/focus.js";
import { VuCodeBlock } from "../code-block/code-block.js";
import type { VuChatSize } from "../internals/ai/chat-types.js";
import { BlockFade } from "./internals/block-fade.js";
import { chatMarkdownStyles } from "./chat-markdown.style.js";
import { withComponentPresets } from "../internals/controllers/preset-controller.js";

export type { VuChatSize } from "./chat-markdown.types.js";
/**
 * @element vu-chat-markdown
 * @summary A chat markdown component for streaming assistant replies: text, lists, tables, code, math and images.
 * @status stable
 * @since 0.1.0
 * @documentation https://velkinui.com/docs/components/chat-markdown
 * @property {string} content - Markdown source string.
 * @property {VuChatSize} size - Type scale.
 * @property {boolean} showApply - Shows Apply on code blocks (`vu-apply` bubbles from them). Default: `false`.
 * @property {boolean} showInsert - Shows Insert on code blocks (`vu-insert`). Default: `false`.
 * @property {(tex: string, display: boolean) => string} renderMath - Renders TeX to trusted HTML (for example KaTeX); enables inline `$…$`. Without it, math shows as code.
 * @property {boolean} loadImages - Loads remote images straight away; otherwise each shows a "Show image" button naming the site, and nothing is fetched until it is pressed. Default: `false`.
 * @dependency vu-code-block
 * @csspart code-block - Each fenced code block (`vu-code-block`).
 * @csspart base - Rendered markdown root.
 * @csspart table - Tables (inside `table-wrap`, which scrolls sideways).
 * @csspart image-load - "Show image" button for a remote image.
 * @csspart image - A loaded image.
 * @csspart math - Inline math.
 * @csspart math-block - Display math.
 */
@customElement("vu-chat-markdown")
@localized()
@withComponentPresets
export class VuChatMarkdown extends LitElement {
  static override styles = chatMarkdownStyles;
  static dependencies = { "vu-code-block": VuCodeBlock };
  /** Markdown source string. */
  @property({ type: String }) content = "";
  /** Type scale. */
  @property({ type: String, reflect: true }) size: VuChatSize = "md";
  /** Shows Apply on code blocks. */
  @property({ type: Boolean }) showApply = false;
  /** Shows Insert on code blocks. */
  @property({ type: Boolean }) showInsert = false;
  /** TeX renderer. */
  @property({ attribute: false }) renderMath?: (tex: string, display: boolean) => string;
  /** Load remote images straight away. */
  @property({ type: Boolean }) loadImages = false;

  private readonly _fade = new BlockFade();

  @state() private _loaded = new Set<string>();

  private _onClick = (e: Event) => {
    const button = (e.target as HTMLElement).closest?.<HTMLButtonElement>('[part="image-load"]');
    const src = button?.dataset.src;
    if (!src) return;
    const same = [...this.renderRoot.querySelectorAll<HTMLElement>('[part="image-load"]')].filter(
      (b) => b.dataset.src === src,
    );
    this._loaded = new Set([...this._loaded, src]);
    void this._focusImage(src, same.indexOf(button!));
  };

  /** The pressed button is gone: its image, the `index`-th one of `src`, takes focus. */
  private async _focusImage(src: string, index: number) {
    await this.updateComplete;
    const image = [...this.renderRoot.querySelectorAll<HTMLElement>('[part="image"]')].filter(
      (img) => img.getAttribute("src") === src,
    )[index];
    if (!image) return;
    image.tabIndex = -1;
    returnFocusFrom(this, image);
  }

  /** Unchanged blocks give Lit equal values, so finished content keeps its DOM while streaming. */
  private _block(block: ChatMarkdownBlock, tight = false): unknown {
    switch (block.type) {
      case "html":
        return unsafeHTML(block.html);
      case "paragraph":
        return unsafeHTML(tight ? block.html : `<p part="p">${block.html}</p>`);
      case "code":
        return html`<vu-code-block
          part="code-block"
          size="sm"
          .language=${block.language}
          .code=${block.code}
          .showApply=${this.showApply}
          .showInsert=${this.showInsert}
        ></vu-code-block>`;
      case "quote":
        return html`<blockquote part="blockquote">
          ${block.blocks.map((b) => this._block(b))}
        </blockquote>`;
      case "list": {
        const items = block.items.map((item) => this._item(item));
        return block.ordered
          ? html`<ol part="ol" start=${block.start === 1 ? nothing : block.start}>
              ${items}
            </ol>`
          : html`<ul part="ul">
              ${items}
            </ul>`;
      }
    }
  }

  private _item(item: ChatMarkdownItem): TemplateResult {
    const tight = !isLooseItem(item);
    const blocks = item.blocks.map((b) => this._block(b, tight));
    return item.done === null
      ? html`<li part="li">${blocks}</li>`
      : html`<li part="li" class="task">
          <input
            type="checkbox"
            disabled
            ?checked=${item.done}
            aria-label=${taskLabel(item.done)}
          />
          ${blocks}
        </li>`;
  }

  /** A reply that streams in only grows; text that is there from the start shows at once. */
  protected override updated(changed: PropertyValues<this>): void {
    const root = this.renderRoot.firstElementChild;
    if (!root || !changed.has("content")) return;
    const before = changed.get("content");
    this._fade.update(root, !!before?.trim() && this.content.startsWith(before));
  }

  override render() {
    const blocks = parseChatMarkdown(this.content, {
      renderMath: this.renderMath,
      loadImages: this.loadImages,
      loadedImages: this._loaded,
    });
    /* Clicks come from the rendered "Show image" buttons, which handle the keyboard themselves. */
    // eslint-disable-next-line lit-a11y/click-events-have-key-events
    return html`<div part="base" @click=${this._onClick}>
      ${blocks.map((block) => this._block(block))}
    </div>`;
  }
}
declare global {
  interface HTMLElementTagNameMap {
    "vu-chat-markdown": VuChatMarkdown;
  }
}
