import { html, LitElement, nothing } from "lit";
import { localized } from "@lit/localize";
import { customElement, property, state } from "lit/decorators.js";
import { VuIcon } from "../icon/icon.js";
import { ICONS } from "../internals/icon.js";
import { msg, str } from "../internals/utils/localize.js";
import { panelRowStyles, splitPath } from "../internals/ai/file-kind.js";
import { FoldMotion } from "../internals/controllers/fold-motion.js";
import { RollingText } from "../internals/controllers/rolling-text.js";
import type {
  VuSearchDetail,
  VuSearchFileResult,
  VuSearchMatch,
  VuSearchOpenDetail,
  VuSearchReplaceDetail,
} from "./search-panel.types.js";
import { searchPanelStyles } from "./search-panel.style.js";
import { withComponentPresets } from "../internals/controllers/preset-controller.js";

export type {
  VuSearchDetail,
  VuSearchFileResult,
  VuSearchMatch,
  VuSearchOpenDetail,
  VuSearchReplaceDetail,
} from "./search-panel.types.js";

/** Characters of context kept before a match on long lines. */
const LEAD = 24;

/**
 * @element vu-search-panel
 * @summary A find-in-files panel: search and replace fields with options, and matches grouped by file.
 * @status stable
 * @since 0.1.0
 * @documentation https://velkinui.com/docs/components/search-panel
 * @dependency vu-icon
 * @property {string} query - Search text.
 * @property {string} replace - Replacement text.
 * @property {boolean} showReplace - Shows the replace field and previews replacements. Default: `false`.
 * @property {boolean} matchCase - Match case. Default: `false`.
 * @property {boolean} wholeWord - Whole words only. Default: `false`.
 * @property {boolean} regex - Treat the query as a regular expression. Default: `false`.
 * @property {VuSearchFileResult[]} results - Matches grouped by file (the host searches).
 * @property {boolean} searching - Search in progress. Default: `false`.
 * @fires {CustomEvent<VuSearchDetail>} vu-search - The query, replacement or an option changed.
 * @fires {CustomEvent<VuSearchOpenDetail>} vu-open - Go to a match.
 * @fires {CustomEvent<VuSearchReplaceDetail>} vu-replace - Replace one match (`line`, `start` and `length` set) or every match in a file.
 * @fires {CustomEvent<void>} vu-replace-all - Replace every match.
 * @csspart base - The panel.
 * @csspart query - Search field.
 * @csspart replace - Replace field.
 * @csspart summary - Result count line.
 * @csspart group - One file.
 * @csspart match - One match row.
 */
@customElement("vu-search-panel")
@localized()
@withComponentPresets
export class VuSearchPanel extends LitElement {
  static override styles = [panelRowStyles, searchPanelStyles];
  static dependencies = { "vu-icon": VuIcon };

  /** Search text. */
  @property({ type: String }) query = "";
  /** Replacement text. */
  @property({ type: String }) replace = "";
  /** Shows the replace field. */
  @property({ type: Boolean, reflect: true }) showReplace = false;
  /** Match case. */
  @property({ type: Boolean }) matchCase = false;
  /** Whole words only. */
  @property({ type: Boolean }) wholeWord = false;
  /** Regular expression. */
  @property({ type: Boolean }) regex = false;
  /** Matches by file. */
  @property({ attribute: false }) results: VuSearchFileResult[] = [];
  /** Search in progress. */
  @property({ type: Boolean, reflect: true }) searching = false;

  @state() private _collapsed = new Set<string>();

  private readonly _roll = new RollingText(this);
  private readonly _fold = new FoldMotion(this);
  /** The results on their way answer typing: their count changes at once. */
  private _typing = false;

  private _emit<T>(type: string, detail?: T) {
    this.dispatchEvent(new CustomEvent<T>(type, { detail, bubbles: true, composed: true }));
  }

  private _search(typing = false) {
    this._typing = typing;
    this._emit<VuSearchDetail>("vu-search", {
      query: this.query,
      replace: this.replace,
      matchCase: this.matchCase,
      wholeWord: this.wholeWord,
      regex: this.regex,
    });
  }

  private _option(key: "matchCase" | "wholeWord" | "regex", text: string, name: string) {
    return html`<button
      type="button"
      class="opt"
      aria-pressed=${this[key] ? "true" : "false"}
      aria-label=${name}
      title=${name}
      @click=${() => {
        this[key] = !this[key];
        this._search();
      }}
    >
      ${text}
    </button>`;
  }

  private _line(m: VuSearchMatch) {
    const cut = m.start > LEAD ? m.start - LEAD : 0;
    const before = (cut ? "…" : "") + m.text.slice(cut, m.start).trimStart();
    const hit = m.text.slice(m.start, m.start + m.length);
    const after = m.text.slice(m.start + m.length);
    const replacing = this.showReplace && this.query;
    return html`<span class="line ellipsis"
      >${before}${
        replacing ? html`<del>${hit}</del><ins>${this.replace}</ins>` : html`<mark>${hit}</mark>`
      }${after}</span
    >`;
  }

  private _replaceMatches(detail: VuSearchReplaceDetail) {
    this._typing = false;
    this._emit<VuSearchReplaceDetail>("vu-replace", detail);
  }

  private _toggle(file: string, press: MouseEvent) {
    const next = new Set(this._collapsed);
    /* From the keyboard it opens at once. */
    if (press.detail) this._fold.play(file, next.has(file));
    if (next.has(file)) next.delete(file);
    else next.add(file);
    this._collapsed = next;
  }

  private _countText(total: number, files: number): string {
    if (total === 1) return msg("1 result in 1 file", { desc: "Search result count." });
    if (files === 1) {
      return msg(str`${total} results in 1 file`, { desc: "Search result count." });
    }
    return msg(str`${total} results in ${files} files`, { desc: "Search result count." });
  }

  override render() {
    const total = this.results.reduce((n, r) => n + r.matches.length, 0);
    const files = this.results.length;
    const replacing = this.showReplace;
    const summary = this.searching
      ? msg("Searching…", { desc: "Search in progress." })
      : total
        ? this._countText(total, files)
        : msg("No results", { desc: "Search found nothing." });
    /* A sentence set from the right cannot be laid out digit by digit: it changes at once. */
    const rolls = this.hasUpdated && !this._typing;
    const digits = this._roll.render(summary, total, rolls);
    return html`
      <div part="base">
        <div class="fields">
          <button
            type="button"
            class="icon-btn expand"
            aria-expanded=${replacing ? "true" : "false"}
            aria-label=${msg("Replace", { desc: "Show the replace field." })}
            title=${msg("Replace", { desc: "Show the replace field." })}
            @click=${() => {
              this.showReplace = !this.showReplace;
            }}
          >
            <vu-icon
              class="chevron ${replacing ? "open" : ""}"
              icon=${ICONS.chevronRight}
              aria-hidden="true"
            ></vu-icon>
          </button>
          <div class="field-stack">
            <div class="field">
              <input
                part="query"
                type="search"
                spellcheck="false"
                aria-label=${msg("Search", { desc: "Search field name." })}
                placeholder=${msg("Search", { desc: "Search field name." })}
                .value=${this.query}
                @input=${(e: Event) => {
                  this.query = (e.target as HTMLInputElement).value;
                  this._search(true);
                }}
              />
              ${this._option("matchCase", "Aa", msg("Match Case", { desc: "Search option." }))}
              ${this._option("wholeWord", "ab", msg("Whole Word", { desc: "Search option." }))}
              ${this._option("regex", ".*", msg("Regular Expression", { desc: "Search option." }))}
            </div>
            ${
              replacing
                ? html`<div class="field">
                    <input
                      part="replace"
                      type="text"
                      spellcheck="false"
                      aria-label=${msg("Replace with", { desc: "Replace field name." })}
                      placeholder=${msg("Replace", { desc: "Show the replace field." })}
                      .value=${this.replace}
                      @input=${(e: Event) => {
                        this.replace = (e.target as HTMLInputElement).value;
                        this._search(true);
                      }}
                    />
                    <button
                      type="button"
                      class="icon-btn"
                      ?disabled=${!total}
                      aria-label=${msg("Replace All", { desc: "Replace every match." })}
                      title=${msg("Replace All", { desc: "Replace every match." })}
                      @click=${() => {
                        this._typing = false;
                        this._emit("vu-replace-all");
                      }}
                    >
                      <vu-icon icon=${ICONS.replace} aria-hidden="true"></vu-icon>
                    </button>
                  </div>`
                : nothing
            }
          </div>
        </div>
        ${
          this.query
            ? html`<p part="summary" class="muted" role="status">
                <span class="count-text" ?data-rolling=${this._roll.active}
                  >${digits}${summary}</span
                >
              </p>`
            : nothing
        }
        <ul class="groups">
          ${this.results.map((r) => {
            const open = !this._collapsed.has(r.file);
            const closing = this._fold.closing(r.file);
            const { base, dir } = splitPath(r.file);
            return html`<li part="group">
              <div class="head">
                <button
                  type="button"
                  class="row-btn"
                  aria-expanded=${open ? "true" : "false"}
                  @click=${(e: MouseEvent) => this._toggle(r.file, e)}
                >
                  <vu-icon
                    class="chevron ${open ? "open" : ""}"
                    icon=${ICONS.chevronRight}
                    aria-hidden="true"
                  ></vu-icon>
                  <span class="file ellipsis">${base}</span>
                  ${dir ? html`<span class="dir ellipsis muted">${dir}</span>` : nothing}
                  <span class="count">${r.matches.length}</span>
                </button>
                ${
                  replacing
                    ? html`<button
                        type="button"
                        class="icon-btn"
                        aria-label=${msg(str`Replace in ${base}`, { desc: "Replace all matches in one file." })}
                        title=${msg(str`Replace in ${base}`, { desc: "Replace all matches in one file." })}
                        @click=${() => this._replaceMatches({ file: r.file, replace: this.replace })}
                      >
                        <vu-icon icon=${ICONS.replace} aria-hidden="true"></vu-icon>
                      </button>`
                    : nothing
                }
              </div>
              ${
                open || closing
                  ? html`<div data-fold=${r.file} ?inert=${!open}>
                      <ul class="rows">
                        ${r.matches.map(
                          (m) =>
                            html`<li part="match">
                              <button
                                type="button"
                                class="row-btn"
                                aria-label=${msg(str`Line ${m.line}: ${m.text.trim()}`, { desc: "Search match name." })}
                                @click=${() => this._emit<VuSearchOpenDetail>("vu-open", { file: r.file, line: m.line, start: m.start, length: m.length })}
                              >
                                ${this._line(m)}
                                <span class="ln muted" aria-hidden="true">${m.line}</span>
                              </button>
                              ${
                                replacing
                                  ? html`<button
                                      type="button"
                                      class="icon-btn"
                                      aria-label=${msg(str`Replace on Line ${m.line}`, { desc: "Replace one match." })}
                                      title=${msg("Replace", { desc: "Show the replace field." })}
                                      @click=${() =>
                                        this._replaceMatches({
                                          file: r.file,
                                          line: m.line,
                                          start: m.start,
                                          length: m.length,
                                          replace: this.replace,
                                        })}
                                    >
                                      <vu-icon icon=${ICONS.replace} aria-hidden="true"></vu-icon>
                                    </button>`
                                  : nothing
                              }
                            </li>`,
                        )}
                      </ul>
                    </div>`
                  : nothing
              }
            </li>`;
          })}
        </ul>
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "vu-search-panel": VuSearchPanel;
  }
}
