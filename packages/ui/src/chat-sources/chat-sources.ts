import { html, LitElement, nothing } from "lit";
import { localized } from "@lit/localize";
import { customElement, property } from "lit/decorators.js";
import { VuIcon } from "../icon/icon.js";
import { ICONS } from "../internals/icon.js";
import { msg, str } from "../internals/utils/localize.js";
import { safeUrl } from "../internals/utils/safe-url.js";
import type {
  VuChatOpenChangeDetail,
  VuChatSize,
  VuChatSource,
} from "../internals/ai/chat-types.js";
import { renderSourceBadge, sourceDomain } from "../internals/ai/source.js";
import { chatSourcesStyles } from "./chat-sources.style.js";
import { withComponentPresets } from "../internals/controllers/preset-controller.js";
import { ignoreNestedOpenEvents } from "../internals/utils/nested-open-events.js";

export type { VuChatOpenChangeDetail, VuChatSize, VuChatSource } from "./chat-sources.types.js";
/**
 * @element vu-chat-sources
 * @summary A chat sources component: a compact "N sources" control that opens the numbered list of cited sources.
 * @status experimental
 * @since 0.1.0
 * @documentation https://velkinui.com/docs/components/chat-sources
 * @dependency vu-icon
 * @slot - Custom source items, used when `sources` is empty.
 * @property {VuChatSource[]} sources - Cited sources, numbered in order (matching `vu-citation` `index`).
 * @property {boolean} open - Expanded sources panel.
 * @property {string} heading - Trigger text override; defaults to "N sources" (or "Sources").
 * @property {VuChatSize} size - Density.
 * @fires {CustomEvent<VuChatOpenChangeDetail>} vu-open-change - Expanded state changed.
 * @csspart base - Outer surface.
 * @csspart trigger - Disclosure trigger.
 * @csspart list - Sources list.
 * @csspart source - One source in the list.
 */
@customElement("vu-chat-sources")
@localized()
@withComponentPresets
export class VuChatSources extends LitElement {
  static override styles = chatSourcesStyles;
  static dependencies = { "vu-icon": VuIcon };
  /** Cited sources. */
  @property({ attribute: false }) sources: VuChatSource[] = [];
  /** Expanded sources panel. */
  @property({ type: Boolean, reflect: true }) open = false;
  /** Trigger text override. */
  @property({ type: String }) heading = "";
  /** Density. */
  @property({ type: String, reflect: true }) size: VuChatSize = "md";
  constructor() {
    super();
    ignoreNestedOpenEvents(this);
  }

  private _toggle() {
    this.open = !this.open;
    this.dispatchEvent(
      new CustomEvent<VuChatOpenChangeDetail>("vu-open-change", {
        detail: { open: this.open },
        bubbles: true,
        composed: true,
      }),
    );
  }
  override render() {
    const count = this.sources.length;
    const title =
      this.heading.trim() ||
      (count
        ? count === 1
          ? msg("1 source", { desc: "One cited source." })
          : msg(str`${count} sources`, { desc: "Number of cited sources." })
        : msg("Sources", { desc: "Chat citation sources heading." }));
    return html`
      <div part="base">
        <button
          type="button"
          part="trigger"
          aria-expanded=${this.open ? "true" : "false"}
          aria-controls="list"
          @click=${this._toggle}
        >
          ${
            count
              ? html`<span class="stack"
                  >${this.sources.slice(0, 3).map((s) => renderSourceBadge(s))}</span
                >`
              : nothing
          }
          <span>${title}</span>
          <vu-icon class="chevron" icon=${ICONS.chevronRight} aria-hidden="true"></vu-icon>
        </button>
        <div id="list" part="list" ?hidden=${!this.open}>
          ${
            count
              ? html`<ol class="sources">
                  ${this.sources.map((s, i) => {
                    const url = safeUrl(s.url);
                    return html`<li part="source">
                      <span class="num" aria-hidden="true">${i + 1}</span>
                      <div class="body">
                        ${
                          url
                            ? html`<a
                                class="title"
                                href=${url}
                                target="_blank"
                                rel="noopener noreferrer"
                                >${s.title}</a
                              >`
                            : html`<span class="title">${s.title}</span>`
                        }
                        ${
                          url
                            ? html`<span class="site"
                                >${renderSourceBadge(s)}${sourceDomain(s.url)}</span
                              >`
                            : nothing
                        }
                        ${s.snippet ? html`<p class="snippet">${s.snippet}</p>` : nothing}
                      </div>
                    </li>`;
                  })}
                </ol>`
              : html`<slot></slot>`
          }
        </div>
      </div>
    `;
  }
}
declare global {
  interface HTMLElementTagNameMap {
    "vu-chat-sources": VuChatSources;
  }
}
