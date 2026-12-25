import { html, LitElement, nothing } from "lit";
import { localized } from "@lit/localize";
import { customElement, property } from "lit/decorators.js";
import { VuTooltip } from "../tooltip/tooltip.js";
import { msg, str } from "../internals/utils/localize.js";
import { safeUrl } from "../internals/utils/safe-url.js";
import type { VuChatSource } from "../internals/ai/chat-types.js";
import { renderSourceBadge, sourceDomain, sourceShortName } from "../internals/ai/source.js";
import { citationStyles } from "./citation.style.js";
import { withComponentPresets } from "../internals/controllers/preset-controller.js";

export type { VuChatSource } from "./citation.types.js";

/**
 * @element vu-citation
 * @summary An inline citation chip naming its source, with the sources in a hover card.
 * @status experimental
 * @since 0.1.0
 * @documentation https://velkinui.com/docs/components/citation
 * @dependency vu-tooltip
 * @property {VuChatSource[]} sources - Cited sources; the chip names the first and counts the rest ("mozilla +2").
 * @property {number | null} index - Shows a number instead of the site name, for numbered references. Default: `null`.
 * @csspart chip - The link.
 * @csspart card - Hover card content.
 */
@customElement("vu-citation")
@localized()
@withComponentPresets
export class VuCitation extends LitElement {
  static override styles = citationStyles;
  static dependencies = { "vu-tooltip": VuTooltip };

  /** Cited sources. */
  @property({ attribute: false }) sources: VuChatSource[] = [];
  /** Numbered reference. */
  @property({ type: Number }) index: number | null = null;

  override render() {
    const [first, ...rest] = this.sources;
    if (!first) return nothing;
    const more = rest.length;
    const href = safeUrl(first.url);
    const shown = this.index != null ? String(this.index) : sourceShortName(first);
    const title = first.title;
    const name = more
      ? msg(str`Source: ${title}, and ${more} more`, {
          desc: "Citation link name with extra sources.",
        })
      : msg(str`Source: ${title}`, { desc: "Citation link name." });
    const chip = html`<span class="text">${shown}</span>${
        more ? html`<span class="more">+${more}</span>` : nothing
      }`;
    return html`
      <vu-tooltip placement="top" interactive>
        ${
          href
            ? html`<a
                part="chip"
                href=${href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label=${name}
                >${chip}</a
              >`
            : html`<span part="chip" tabindex="0" role="note" aria-label=${name}>${chip}</span>`
        }
        <div slot="tooltip" part="card">
          ${this.sources.map((s) => {
            const url = safeUrl(s.url);
            return html`<div class="source">
              <div class="site">
                ${renderSourceBadge(s)}<span>${sourceDomain(s.url) || s.title}</span>
              </div>
              ${
                url
                  ? html`<a class="title" href=${url} target="_blank" rel="noopener noreferrer"
                      >${s.title}</a
                    >`
                  : html`<span class="title">${s.title}</span>`
              }
              ${s.snippet ? html`<p class="snippet">${s.snippet}</p>` : nothing}
            </div>`;
          })}
        </div>
      </vu-tooltip>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "vu-citation": VuCitation;
  }
}
