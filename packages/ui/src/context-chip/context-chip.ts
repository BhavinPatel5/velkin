import { html, LitElement, nothing } from "lit";
import { localized } from "@lit/localize";
import { customElement, property } from "lit/decorators.js";
import { VuIcon } from "../icon/icon.js";
import { ICONS } from "../internals/icon.js";
import { msg, str } from "../internals/utils/localize.js";
import { safeUrl } from "../internals/utils/safe-url.js";
import type {
  VuContextChipRemoveDetail,
  VuContextChipSize,
  VuContextKind,
} from "./context-chip.types.js";
import { CONTEXT_KIND_ICON } from "../internals/ai/context-kind.js";
import { contextChipStyles } from "./context-chip.style.js";
import { withComponentPresets } from "../internals/controllers/preset-controller.js";
import { RemovalGap } from "../internals/controllers/removal-gap.js";
import { popIn } from "../internals/utils/pop-in.js";

export type {
  VuContextChipRemoveDetail,
  VuContextChipSize,
  VuContextKind,
} from "./context-chip.types.js";

/**
 * @element vu-context-chip
 * @summary A context chip component for a file, selection, or link attached to a prompt.
 * @status stable
 * @since 0.1.0
 * @documentation https://velkinui.com/docs/components/context-chip
 * @dependency vu-icon
 * @slot icon - Custom leading glyph (e.g. a file-type icon).
 * @property {VuContextKind} kind - What the item is; picks the glyph and the spoken type. Default: `"file"`.
 * @property {string} label - Name shown in the chip (file name, symbol, page title).
 * @property {string} detail - Secondary text after the label (line range, folder, host).
 * @property {string} href - Makes the label a link (opens in a new tab).
 * @property {boolean} closable - Shows the remove control. Default: `false`.
 * @property {VuContextChipSize} size - Density. Default: `"md"`.
 * @fires {CustomEvent<VuContextChipRemoveDetail>} vu-close - Remove requested.
 * @csspart base - Chip.
 * @csspart icon - Leading glyph.
 * @csspart label - Name.
 * @csspart detail - Secondary text.
 * @csspart remove - Remove button.
 */
@customElement("vu-context-chip")
@localized()
@withComponentPresets
export class VuContextChip extends LitElement {
  static override styles = contextChipStyles;
  static dependencies = { "vu-icon": VuIcon };

  /** What the item is. */
  @property({ type: String, reflect: true }) kind: VuContextKind = "file";
  /** Name shown in the chip. */
  @property({ type: String }) label = "";
  /** Secondary text after the label. */
  @property({ type: String }) detail = "";
  /** Makes the label a link. */
  @property({ type: String }) href = "";
  /** Shows the remove control. */
  @property({ type: Boolean, reflect: true }) closable = false;
  /** Density. */
  @property({ type: String, reflect: true }) size: VuContextChipSize = "md";

  private readonly _gap = new RemovalGap(this);
  /** A shadow root this early is declarative: people have seen the chip already. */
  private readonly _serverRendered = !!this.shadowRoot;

  /** Pops in when it answers something the user just did, not when a page opens with it. */
  protected override firstUpdated(): void {
    if (this._serverRendered || !navigator.userActivation?.isActive) return;
    popIn(this.renderRoot.querySelector<HTMLElement>('[part="base"]')!, 0.8);
  }

  private _kindName(): string {
    switch (this.kind) {
      case "folder":
        return msg("Folder", { desc: "Context item type." });
      case "selection":
        return msg("Selection", { desc: "Context item type: selected code." });
      case "symbol":
        return msg("Symbol", { desc: "Context item type: code symbol." });
      case "url":
        return msg("Link", { desc: "Context item type." });
      case "terminal":
        return msg("Terminal", { desc: "Context item type." });
      case "region":
        return msg("Area", { desc: "Context item type: an area marked on a page or image." });
      case "image":
        return msg("Image", { desc: "File kind label: image." });
      case "doc":
        return msg("Document", { desc: "Context item type." });
      default:
        return msg("File", { desc: "Generic file label used as fallback name or kind." });
    }
  }

  private _remove() {
    this._gap.expect();
    this.dispatchEvent(
      new CustomEvent<VuContextChipRemoveDetail>("vu-close", {
        detail: { label: this.label, kind: this.kind },
        bubbles: true,
        composed: true,
      }),
    );
  }

  override render() {
    const text = html`<span class="visually-hidden">${this._kindName()}: </span
      ><span part="label">${this.label}</span>${
        this.detail ? html`<span part="detail">${this.detail}</span>` : nothing
      }`;
    const href = safeUrl(this.href);
    const removeName = msg(str`Remove ${this.label}`, {
      desc: "Accessible name for removing a pivot field chip.",
    });
    return html`<span part="base">
      <span part="icon" aria-hidden="true"
        ><slot name="icon"
          ><vu-icon icon=${CONTEXT_KIND_ICON[this.kind] ?? ICONS.document}></vu-icon></slot
      ></span>
      ${
        href
          ? html`<a class="text" href=${href} target="_blank" rel="noopener noreferrer">${text}</a>`
          : html`<span class="text">${text}</span>`
      }
      ${
        this.closable
          ? html`<button
              type="button"
              part="remove"
              aria-label=${removeName}
              title=${removeName}
              @click=${this._remove}
            >
              <vu-icon icon=${ICONS.close} aria-hidden="true"></vu-icon>
            </button>`
          : nothing
      }
    </span>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "vu-context-chip": VuContextChip;
  }
}
