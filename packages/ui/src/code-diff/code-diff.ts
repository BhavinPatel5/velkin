import { html, LitElement, nothing, type PropertyValues, type TemplateResult } from "lit";
import { localized } from "@lit/localize";
import { customElement, property, state } from "lit/decorators.js";
import { VuButton } from "../button/button.js";
import { VuIcon } from "../icon/icon.js";
import { ICONS } from "../internals/icon.js";
import { msg, str } from "../internals/utils/localize.js";
import { FoldMotion } from "../internals/controllers/fold-motion.js";
import { rollingCount } from "../internals/utils/rolling-count.js";
import { returnFocusFrom } from "../internals/utils/focus.js";
import { renderTokens, tokenizeCode, type CodeToken } from "../internals/ai/code-highlight.js";
import {
  applyHunks,
  buildHunks,
  diffLines,
  diffStats,
  type DiffHunk,
  type DiffRow,
} from "../internals/ai/line-diff.js";
import type { VuChatSize } from "../internals/ai/chat-types.js";
import type {
  VuCodeDiffChangeDetail,
  VuCodeDiffDecision,
  VuCodeDiffView,
} from "./code-diff.types.js";
import { codeDiffStyles } from "./code-diff.style.js";
import { withComponentPresets } from "../internals/controllers/preset-controller.js";

export type {
  VuChatSize,
  VuCodeDiffChangeDetail,
  VuCodeDiffDecision,
  VuCodeDiffView,
} from "./code-diff.types.js";

type SplitCell = { line: number; tokens: CodeToken[]; kind: "same" | "del" | "add" } | null;

/**
 * @element vu-code-diff
 * @summary A code diff component showing changes to a file, with per-change review.
 * @status stable
 * @since 0.1.0
 * @documentation https://velkinui.com/docs/components/code-diff
 * @dependency vu-button
 * @dependency vu-icon
 * @slot actions - Extra header actions (e.g. Open file).
 * @property {string} original - Text before the change.
 * @property {string} modified - Text after the change.
 * @property {string} language - Language id for syntax colours.
 * @property {string} filename - File path in the header.
 * @property {VuCodeDiffView} view - `unified` or `split` (side by side). Default: `"unified"`.
 * @property {boolean} reviewable - Adds Keep / Undo for each change and for the whole file; a decided change folds to its header, which opens it again. Default: `false`.
 * @property {number} context - Unchanged lines shown around each change. Default: `3`.
 * @property {VuChatSize} size - Type scale. Default: `"md"`.
 * @fires {CustomEvent<VuCodeDiffChangeDetail>} vu-change - A review decision changed; carries every hunk's decision and the resulting file text.
 * @csspart base - Outer surface.
 * @csspart header - Header row.
 * @csspart filename - File path.
 * @csspart stats - Added / removed counts.
 * @csspart view-toggle - Split view toggle.
 * @csspart body - Scrollable diff.
 * @csspart hunk - One change with its context.
 * @csspart hunk-header - Line range and per-change actions.
 * @csspart row - One diff line.
 */
@customElement("vu-code-diff")
@localized()
@withComponentPresets
export class VuCodeDiff extends LitElement {
  static override styles = codeDiffStyles;
  static dependencies = { "vu-button": VuButton, "vu-icon": VuIcon };

  /** Text before the change. */
  @property({ type: String }) original = "";
  /** Text after the change. */
  @property({ type: String }) modified = "";
  /** Language id for syntax colours. */
  @property({ type: String }) language = "";
  /** File path in the header. */
  @property({ type: String }) filename = "";
  /** `unified` or `split`. */
  @property({ type: String, reflect: true }) view: VuCodeDiffView = "unified";
  /** Adds Keep / Undo for each change and for the whole file. */
  @property({ type: Boolean, reflect: true }) reviewable = false;
  /** Unchanged lines shown around each change. */
  @property({ type: Number }) context = 3;
  /** Type scale. */
  @property({ type: String, reflect: true }) size: VuChatSize = "md";

  @state() private _decisions: VuCodeDiffDecision[] = [];
  /** Changes folded to their header. */
  @state() private _folded = new Set<number>();
  private readonly _fold = new FoldMotion(this);
  /** Keeps the change at the top of the view in its place when all of them fold. */
  private _keepPlace: (() => void) | null = null;

  private _rows: DiffRow[] = [];
  private _hunks: DiffHunk[] = [];
  /* A new `context` joined or split changes the user already decided on. */
  private _regrouped = false;
  private _aTokens: CodeToken[][] = [];
  private _bTokens: CodeToken[][] = [];

  protected override willUpdate(changed: PropertyValues<this>): void {
    if (changed.has("original") || changed.has("modified")) {
      this._rows = diffLines(this.original, this.modified);
      this._hunks = this._group();
      this._decisions = this._hunks.map(() => "pending");
      this._folded = new Set();
    } else if (changed.has("context")) {
      const hunks = this._group();
      const decided = this._decisions.some((d) => d !== "pending");
      this._regrouped = decided && hunks.length !== this._hunks.length;
      this._decisions = this._carryOver(hunks);
      this._hunks = hunks;
      this._folded = this._decided();
    }
    if (changed.has("original") || changed.has("modified") || changed.has("language")) {
      this._aTokens = tokenizeCode(this.original, this.language);
      this._bTokens = tokenizeCode(this.modified, this.language);
    }
  }

  protected override updated(): void {
    this._keepPlace?.();
    this._keepPlace = null;
    if (!this._regrouped) return;
    this._regrouped = false;
    this._emitChange();
  }

  private _decided(): Set<number> {
    return new Set([...this._decisions.keys()].filter((i) => this._decisions[i] !== "pending"));
  }

  /** Folds or opens changes; only a single one that was pressed moves, never the whole file. */
  private _setFolded(next: Set<number>, press: MouseEvent, only?: number) {
    if (only === undefined) this._keepPlace = this._capturePlace();
    else if (press.detail && next.has(only) !== this._folded.has(only)) {
      this._fold.play(String(only), !next.has(only));
    }
    this._folded = next;
  }

  private _capturePlace(): (() => void) | null {
    const body = this.renderRoot.querySelector<HTMLElement>('[part="body"]');
    if (!body?.scrollTop) return null;
    const { top } = body.getBoundingClientRect();
    const hunk = [...body.querySelectorAll('[part="hunk"]')].find(
      (el) => el.getBoundingClientRect().bottom > top,
    );
    if (!hunk) return null;
    const at = Math.max(top, hunk.getBoundingClientRect().top);
    return () => (body.scrollTop += hunk.getBoundingClientRect().top - at);
  }

  private _group(): DiffHunk[] {
    return buildHunks(this._rows, Math.max(0, Math.round(this.context)));
  }

  /** The current decisions for the same changes grouped as `hunks`; joined ones that differ start over. */
  private _carryOver(hunks: DiffHunk[]): VuCodeDiffDecision[] {
    const old = new Map(
      this._hunks.flatMap((h, i) => h.rows.map((r) => [r, this._decisions[i]!] as const)),
    );
    return hunks.map((h) => {
      const found = new Set(h.rows.filter((r) => r.type !== "same").map((r) => old.get(r)!));
      return found.size === 1 ? [...found][0]! : "pending";
    });
  }

  /** The file text the current decisions produce (pending changes count as kept). */
  get resultText(): string {
    return applyHunks(
      this.original,
      this.modified,
      this._rows,
      this._hunks,
      (i) => this._decisions[i] !== "undone",
    );
  }

  private _decide(index: number | "all", decision: VuCodeDiffDecision, press: MouseEvent) {
    this._decisions =
      index === "all"
        ? this._decisions.map(() => decision)
        : this._decisions.map((d, i) => (i === index ? decision : d));
    const one = index === "all" && this._hunks.length === 1 ? 0 : index;
    if (one === "all") this._setFolded(this._decided(), press);
    else this._setFolded(new Set([...this._folded, one]), press, one);
    this._emitChange();
    void this._focusOpposite(index, decision);
  }

  /** The pressed button is disabled now: focus the opposite one. */
  private async _focusOpposite(index: number | "all", decision: VuCodeDiffDecision) {
    await this.updateComplete;
    const scope = this.renderRoot.querySelectorAll(
      index === "all" ? '[part="header"]' : '[part="hunk"]',
    )[index === "all" ? 0 : index];
    const button = scope?.querySelector<VuButton>(decision === "undone" ? ".keep" : ".undo");
    /* It may have been disabled itself until now. */
    await button?.updateComplete;
    returnFocusFrom(this, button ?? this.renderRoot.querySelector<HTMLElement>('[part="body"]'));
  }

  private _emitChange() {
    this.dispatchEvent(
      new CustomEvent<VuCodeDiffChangeDetail>("vu-change", {
        detail: { decisions: [...this._decisions], text: this.resultText },
        bubbles: true,
        composed: true,
      }),
    );
  }

  private _code(tokens: CodeToken[] | undefined) {
    return html`<span class="lc">${renderTokens(tokens ?? [])}</span>`;
  }

  private _hidden(kind: DiffRow["type"]) {
    if (kind === "add")
      return html`<span class="visually-hidden"
        >${msg("Added:", { desc: "Diff line prefix: added." })}
      </span>`;
    if (kind === "del")
      return html`<span class="visually-hidden"
        >${msg("Removed:", { desc: "Diff line prefix: removed." })}
      </span>`;
    return nothing;
  }

  private _unifiedRow(r: DiffRow): TemplateResult {
    const a = r.type !== "add" ? r.a + 1 : "";
    const b = r.type !== "del" ? r.b + 1 : "";
    const tokens = r.type === "add" ? this._bTokens[r.b] : this._aTokens[r.a];
    const sign = r.type === "add" ? "+" : r.type === "del" ? "−" : "";
    return html`<div part="row" class="row ${r.type}">
      <span class="ln" aria-hidden="true">${a}</span><span class="ln" aria-hidden="true">${b}</span
      ><span class="sign" aria-hidden="true">${sign}</span
      >${this._hidden(r.type)}${this._code(tokens)}
    </div>`;
  }

  /** Pairs removed and added lines of a change block side by side. */
  private _splitRows(rows: DiffRow[]): [SplitCell, SplitCell][] {
    const out: [SplitCell, SplitCell][] = [];
    let dels: SplitCell[] = [];
    let adds: SplitCell[] = [];
    const flush = () => {
      for (let i = 0; i < Math.max(dels.length, adds.length); i++) {
        out.push([dels[i] ?? null, adds[i] ?? null]);
      }
      dels = [];
      adds = [];
    };
    for (const r of rows) {
      if (r.type === "same") {
        flush();
        out.push([
          { line: r.a + 1, tokens: this._aTokens[r.a] ?? [], kind: "same" },
          { line: r.b + 1, tokens: this._bTokens[r.b] ?? [], kind: "same" },
        ]);
      } else if (r.type === "del") {
        dels.push({ line: r.a + 1, tokens: this._aTokens[r.a] ?? [], kind: "del" });
      } else {
        adds.push({ line: r.b + 1, tokens: this._bTokens[r.b] ?? [], kind: "add" });
      }
    }
    flush();
    return out;
  }

  private _splitCell(cell: SplitCell) {
    if (!cell)
      return html`<span class="ln empty" aria-hidden="true"></span><span class="lc empty"></span>`;
    return html`<span class="ln ${cell.kind}" aria-hidden="true">${cell.line}</span
      ><span class="lc ${cell.kind}">${this._hidden(cell.kind)}${renderTokens(cell.tokens)}</span>`;
  }

  private _hunk(h: DiffHunk, i: number): TemplateResult {
    const decision = this._decisions[i] ?? "pending";
    const total = this._hunks.length;
    const n = i + 1;
    const name = msg(str`Change ${n} of ${total}`, { desc: "Diff change group name." });
    const open = !this._folded.has(i);
    return html`<div part="hunk" class="hunk ${decision}" role="group" aria-label=${name}>
      <div part="hunk-header" class="hunk-header">
        <span class="range" aria-hidden="true"
          >@@ −${h.aStart},${h.aCount} +${h.bStart},${h.bCount} @@</span
        >
        ${
          decision !== "pending"
            ? html`<span class="decision"
                  >${decision === "kept" ? msg("Kept", { desc: "Diff change was kept." }) : msg("Undone", { desc: "Diff change was undone." })}</span
                ><button
                  type="button"
                  class="fold"
                  aria-label=${name}
                  aria-expanded=${open ? "true" : "false"}
                  @click=${(e: MouseEvent) => {
                    const next = new Set(this._folded);
                    if (open) next.add(i);
                    else next.delete(i);
                    this._setFolded(next, e, i);
                  }}
                >
                  <vu-icon icon=${ICONS.chevronRight} aria-hidden="true"></vu-icon>
                </button>`
            : nothing
        }
        ${
          this.reviewable
            ? html`<span class="hunk-actions">
                <vu-button
                  class="undo"
                  size="sm"
                  variant="ghost"
                  label=${msg(str`Undo Change ${n}`, { desc: "Undo one diff change." })}
                  ?disabled=${decision === "undone"}
                  @click=${(e: MouseEvent) => this._decide(i, "undone", e)}
                  ><span class="action-text"
                    >${msg("Undo", { desc: "Undo a change." })}</span
                  ></vu-button
                >
                <vu-button
                  class="keep"
                  size="sm"
                  variant="soft"
                  label=${msg(str`Keep Change ${n}`, { desc: "Keep one diff change." })}
                  ?disabled=${decision === "kept"}
                  @click=${(e: MouseEvent) => this._decide(i, "kept", e)}
                  ><span class="action-text strong"
                    >${msg("Keep", { desc: "Keep a change." })}</span
                  ></vu-button
                >
              </span>`
            : nothing
        }
      </div>
      ${
        open || this._fold.closing(String(i))
          ? html`<div data-fold=${i} ?inert=${!open}>${this._lines(h)}</div>`
          : nothing
      }
    </div>`;
  }

  private _lines(h: DiffHunk) {
    if (this.view !== "split") return h.rows.map((r) => this._unifiedRow(r));
    return this._splitRows(h.rows).map(
      ([l, r]) =>
        html`<div part="row" class="split-row">${this._splitCell(l)}${this._splitCell(r)}</div>`,
    );
  }

  override render() {
    const { added, removed } = diffStats(this._rows);
    const pending = this._decisions.some((d) => d === "pending");
    const name =
      this.filename || msg("File", { desc: "Generic file label used as fallback name or kind." });
    return html`
      <div
        part="base"
        role="region"
        aria-label=${msg(str`Changes to ${name}`, { desc: "Diff region name." })}
      >
        <div part="header">
          ${
            this.filename
              ? html`<span part="filename" title=${this.filename}
                  ><vu-icon icon=${ICONS.document} aria-hidden="true"></vu-icon
                  ><span class="path">${this.filename}</span></span
                >`
              : nothing
          }
          <span part="stats">
            <span class="added">${rollingCount(added, `+${added}`)}</span
            ><span class="removed">${rollingCount(removed, `−${removed}`)}</span>
            <span class="visually-hidden"
              >${msg(str`${added} lines added, ${removed} removed`, { desc: "Diff line counts." })}</span
            >
          </span>
          <span class="actions">
            <vu-button
              part="view-toggle"
              size="sm"
              variant="ghost"
              label=${msg("Side by Side", { desc: "Toggle side-by-side diff view." })}
              .pressed=${this.view === "split"}
              @click=${() => (this.view = this.view === "split" ? "unified" : "split")}
              ><span class="action-text"
                >${msg("Split", { desc: "Short label: side-by-side diff." })}</span
              ></vu-button
            >
            <slot name="actions"></slot>
            ${
              this.reviewable && this._hunks.length
                ? html`<vu-button
                      class="undo"
                      size="sm"
                      variant="ghost"
                      ?disabled=${!pending && this._decisions.every((d) => d === "undone")}
                      @click=${(e: MouseEvent) => this._decide("all", "undone", e)}
                      ><span class="action-text"
                        >${msg("Undo All", { desc: "Undo every change in the file." })}</span
                      ></vu-button
                    ><vu-button
                      class="keep"
                      size="sm"
                      variant="soft"
                      color="primary"
                      ?disabled=${!pending && this._decisions.every((d) => d === "kept")}
                      @click=${(e: MouseEvent) => this._decide("all", "kept", e)}
                      ><span class="action-text strong"
                        >${msg("Keep All", { desc: "Keep every change in the file." })}</span
                      ></vu-button
                    >`
                : nothing
            }
          </span>
        </div>
        <div part="body" class="code" tabindex="0">
          ${
            this._hunks.length
              ? this._hunks.map((h, i) => this._hunk(h, i))
              : html`<p class="empty-state">
                  ${
                    this.original === this.modified
                      ? msg("No changes", { desc: "Diff has no changes." })
                      : msg("Only line breaks changed", {
                          desc: "Diff: no line differs, only the line endings or the last line break.",
                        })
                  }
                </p>`
          }
        </div>
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "vu-code-diff": VuCodeDiff;
  }
}
