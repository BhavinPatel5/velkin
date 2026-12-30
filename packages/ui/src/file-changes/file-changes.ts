import { html, LitElement, nothing, type PropertyValues } from "lit";
import { localized } from "@lit/localize";
import { customElement, property } from "lit/decorators.js";
import { VuButton } from "../button/button.js";
import { VuIcon } from "../icon/icon.js";
import { VuTab } from "../tab/tab.js";
import { ICONS } from "../internals/icon.js";
import { msg, str } from "../internals/utils/localize.js";
import { drawMark, renderDrawnMark } from "../internals/styles/drawn-mark.css.js";
import { isExpressiveMotion } from "../internals/utils/motion.js";
import { rollingCount } from "../internals/utils/rolling-count.js";
import { defaultTruePresenceConverter } from "../internals/utils/boolean-attribute.js";
import type { VuChatSize } from "../internals/ai/chat-types.js";
import type {
  VuFileChange,
  VuFileChangeDetail,
  VuFileChangeKind,
  VuFileChangeScope,
} from "./file-changes.types.js";
import { fileChangesStyles } from "./file-changes.style.js";
import { withComponentPresets } from "../internals/controllers/preset-controller.js";

export type {
  VuChatSize,
  VuFileChange,
  VuFileChangeDecision,
  VuFileChangeDetail,
  VuFileChangeKind,
  VuFileChangeScope,
} from "./file-changes.types.js";

const KIND_LETTER: Record<VuFileChangeKind, string> = {
  added: "A",
  modified: "M",
  deleted: "D",
  renamed: "R",
};

/** More files than this at once (Keep All in a large change) show their ticks at once. */
const MAX_DRAWN = 20;

/**
 * @element vu-file-changes
 * @summary A file changes component summarising the files an agent edited, with review actions.
 * @status stable
 * @since 0.1.0
 * @documentation https://velkinui.com/docs/components/file-changes
 * @dependency vu-button
 * @dependency vu-icon
 * @property {VuFileChange[]} files - Changed files with kind, line counts and decision.
 * @property {boolean} reviewable - Adds Keep / Undo per file and for all files. Default: `true`.
 * @property {string} heading - Header override. Default: localized "N files changed".
 * @property {VuChatSize} size - Density. Default: `"md"`.
 * @property {VuFileChangeScope[]} scopes - Which changes to show (e.g. this session, the last turn, uncommitted, the branch); shown as a segmented control under the header.
 * @property {string} scope - Selected scope `value`. Default: the first scope.
 * @fires {CustomEvent<{ value: string }>} vu-scope-change - Another scope was chosen; the host passes the matching `files`.
 * @fires {CustomEvent<VuFileChangeDetail>} vu-open - Open a file (the row was activated).
 * @fires {CustomEvent<VuFileChangeDetail>} vu-keep - Keep a file's changes (`path` empty for all).
 * @fires {CustomEvent<VuFileChangeDetail>} vu-undo - Undo a file's changes (`path` empty for all).
 * @csspart base - Outer card.
 * @csspart header - Summary row.
 * @csspart title - "N files changed".
 * @csspart stats - Total added / removed.
 * @csspart list - File list.
 * @csspart file - One file row.
 * @csspart kind - Change kind letter (A / M / D / R).
 * @csspart path - File path.
 */
@customElement("vu-file-changes")
@localized()
@withComponentPresets
export class VuFileChanges extends LitElement {
  static override styles = fileChangesStyles;
  static dependencies = { "vu-button": VuButton, "vu-icon": VuIcon, "vu-tab": VuTab };

  /** Changed files. */
  @property({ attribute: false }) files: VuFileChange[] = [];
  /** Which changes to show. */
  @property({ attribute: false }) scopes: VuFileChangeScope[] = [];
  /** Selected scope. */
  @property({ type: String }) scope = "";
  /** Adds Keep / Undo per file and for all files. */
  @property({ type: Boolean, converter: defaultTruePresenceConverter }) reviewable = true;
  /** Header override. */
  @property({ type: String }) heading = "";
  /** Density. */
  @property({ type: String, reflect: true }) size: VuChatSize = "md";

  /** A file that has just been kept draws its tick. */
  protected override updated(changed: PropertyValues<this>): void {
    const old = changed.get("files");
    if (!old || !isExpressiveMotion(this)) return;
    const waiting = new Set(
      old.filter((f) => (f.decision ?? "pending") !== "kept").map((f) => f.path),
    );
    const rows = this.renderRoot.querySelectorAll('[part="file"]');
    const kept = [...rows].filter((_, i) => {
      const file = this.files[i]!;
      return file.decision === "kept" && waiting.has(file.path);
    });
    if (kept.length <= MAX_DRAWN) kept.forEach(drawMark);
  }

  private _emit(type: "vu-open" | "vu-keep" | "vu-undo", path: string) {
    this.dispatchEvent(
      new CustomEvent<VuFileChangeDetail>(type, {
        detail: { path },
        bubbles: true,
        composed: true,
      }),
    );
  }

  private _kindName(kind: VuFileChangeKind): string {
    switch (kind) {
      case "added":
        return msg("Added", { desc: "File change kind: new file." });
      case "deleted":
        return msg("Deleted", { desc: "File change kind: deleted file." });
      case "renamed":
        return msg("Renamed", { desc: "File change kind: renamed file." });
      default:
        return msg("Modified", { desc: "File change kind: edited file." });
    }
  }

  private _row(f: VuFileChange) {
    const kind = f.kind ?? "modified";
    const slash = f.path.lastIndexOf("/");
    const dir = slash >= 0 ? f.path.slice(0, slash + 1) : "";
    const base = f.path.slice(slash + 1);
    const decision = f.decision ?? "pending";
    const name = base || f.path;
    return html`<li part="file" class="file ${decision}" data-kind=${kind}>
      <button
        type="button"
        class="open"
        title=${f.from ? `${f.from} → ${f.path}` : f.path}
        @click=${() => this._emit("vu-open", f.path)}
      >
        <span part="kind" class="kind" aria-hidden="true">${KIND_LETTER[kind]}</span>
        <span class="visually-hidden">${this._kindName(kind)}: </span>
        <span part="path" class="path"
          ><span class="base">${name}</span>${
            dir ? html`<span class="dir">${dir}</span>` : nothing
          }</span
        >
        <span class="counts">
          ${f.added ? html`<span class="added">${rollingCount(f.added, `+${f.added}`, { id: f.path })}</span>` : nothing}
          ${f.removed ? html`<span class="removed">${rollingCount(f.removed, `−${f.removed}`, { id: f.path })}</span>` : nothing}
        </span>
      </button>
      ${
        decision !== "pending"
          ? html`<span class="outcome"
              ><span class="decision"
                >${decision === "kept" ? renderDrawnMark("check", true) : nothing}${
                  decision === "kept"
                    ? msg("Kept", { desc: "Diff change was kept." })
                    : msg("Undone", { desc: "Diff change was undone." })
                }</span
              ></span
            >`
          : this.reviewable
            ? html`<span class="row-actions">
                <vu-button
                  size="sm"
                  variant="ghost"
                  iconOnly
                  label=${msg(str`Undo Changes to ${name}`, { desc: "Undo one file's changes." })}
                  title=${msg("Undo", { desc: "Undo a change." })}
                  @click=${() => this._emit("vu-undo", f.path)}
                  ><vu-icon icon=${ICONS.reset}></vu-icon
                ></vu-button>
                <vu-button
                  size="sm"
                  variant="ghost"
                  iconOnly
                  label=${msg(str`Keep Changes to ${name}`, { desc: "Keep one file's changes." })}
                  title=${msg("Keep", { desc: "Keep a change." })}
                  @click=${() => this._emit("vu-keep", f.path)}
                  ><vu-icon icon=${ICONS.check}></vu-icon
                ></vu-button>
              </span>`
            : nothing
      }
    </li>`;
  }

  override render() {
    const count = this.files.length;
    const added = this.files.reduce((n, f) => n + (f.added ?? 0), 0);
    const removed = this.files.reduce((n, f) => n + (f.removed ?? 0), 0);
    const pending = this.files.some((f) => (f.decision ?? "pending") === "pending");
    const title =
      this.heading.trim() ||
      (count === 1
        ? msg("1 file changed", { desc: "File changes summary: one file." })
        : msg(str`${count} files changed`, { desc: "File changes summary: N files." }));
    return html`
      <section part="base" aria-label=${title}>
        <div part="header">
          <span part="title">${title}</span>
          <span part="stats">
            <span class="added">${rollingCount(added, `+${added}`)}</span
            ><span class="removed">${rollingCount(removed, `−${removed}`)}</span>
          </span>
          ${
            this.reviewable && pending && count
              ? html`<span class="all-actions">
                  <vu-button size="sm" variant="ghost" @click=${() => this._emit("vu-undo", "")}
                    ><span class="action-text"
                      >${msg("Undo All", { desc: "Undo every change in the file." })}</span
                    ></vu-button
                  >
                  <vu-button
                    size="sm"
                    variant="soft"
                    color="primary"
                    @click=${() => this._emit("vu-keep", "")}
                    ><span class="action-text strong"
                      >${msg("Keep All", { desc: "Keep every change in the file." })}</span
                    ></vu-button
                  >
                </span>`
              : nothing
          }
        </div>
        ${
          this.scopes.length
            ? html`<vu-tab
                class="scopes"
                size="sm"
                block
                label=${msg("Show changes from", { desc: "File changes scope picker name." })}
                .states=${this.scopes.map((sc) => ({ value: sc.value, label: sc.label }))}
                .value=${this.scope || this.scopes[0]!.value}
                @vu-change=${(e: CustomEvent<{ value: string }>) => {
                  e.stopPropagation();
                  this.scope = e.detail.value;
                  this.dispatchEvent(
                    new CustomEvent<{ value: string }>("vu-scope-change", {
                      detail: { value: e.detail.value },
                      bubbles: true,
                      composed: true,
                    }),
                  );
                }}
              ></vu-tab>`
            : nothing
        }
        <ul part="list">
          ${this.files.map((f) => this._row(f))}
        </ul>
      </section>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "vu-file-changes": VuFileChanges;
  }
}
